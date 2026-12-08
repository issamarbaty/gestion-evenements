import Evenement from '../models/Evenement';
import Salle from '../models/Salle';
import Prestataire from '../models/Prestataire';
import Invite from '../models/Invite';
import { joursRestants } from '../utils/format';
import { normaliserErreur } from './api';

export const STATUTS = ['Planifié', 'En cours', 'Terminé', 'Annulé'];
export const TYPES = ['Mariage', 'Conférence', 'Anniversaire', 'Séminaire', 'Soirée', 'Autre'];
export const SERVICES = ['Traiteur', 'DJ / Musique', 'Décoration', 'Photographe', 'Sonorisation', 'Sécurité', 'Autre'];

// Objet -> FormData (nécessaire pour envoyer une photo). Les fichiers sont gardés tels quels.
const versFormData = (objet) => {
  const f = new FormData();
  Object.keys(objet).forEach(k => {
    const v = objet[k];
    if (v === undefined || v === null) return;
    f.append(k, v instanceof Blob ? v : String(v));
  });
  return f;
};

/**
 * Les données ne sont plus dans localStorage : elles viennent de Laravel / MySQL.
 * Le service garde un cache (lecture synchrone pour les composants) rempli par charger().
 * Chaque action (écriture) appelle l'API ; le composant recharge ensuite les données.
 * Le serveur reste l'autorité : il revalide tout (capacité, disponibilité, budget, droits).
 */
class GestionEvenementsService {
  constructor(api) {
    this.api = api;
    this.evenements = [];
    this.salles = [];
    this.prestataires = [];
    this.invites = [];
    this.organisateurs = [];
    this.statistiquesPlateforme = null;
    this.profilPrestataireId = null;
  }

  // ---------- Chargement ----------
  async charger() {
    try {
      const { data } = await this.api.get('/donnees');
      this.salles = data.salles.map(o => new Salle(o));
      this.prestataires = data.prestataires.map(o => new Prestataire(o));
      this.evenements = data.evenements.map(o => new Evenement(o));
      this.invites = data.invites.map(o => new Invite(o));
      this.organisateurs = data.organisateurs || [];
      this.statistiquesPlateforme = data.statistiques || null;
      this.profilPrestataireId = data.profilPrestataireId || null;
      return { ok: true };
    } catch (e) {
      return { ok: false, ...normaliserErreur(e) };
    }
  }

  // appel API -> { ok, data } ou { ok:false, raison, erreurs }
  async appeler(methode, url, corps) {
    try {
      const reponse = await this.api[methode](url, corps);
      return { ok: true, data: reponse.data };
    } catch (e) {
      return { ok: false, ...normaliserErreur(e) };
    }
  }

  // ---------- Evenements ----------
  corpsEvenement(d) {
    return {
      titre: d.titre.trim(),
      type: d.type.trim(),
      date: d.date,
      nbInvites: Number(d.nbInvites),
      budgetPrevu: Number(d.budgetPrevu),
      salleId: Number(d.salleId),
      prestataireIds: (d.prestataireIds || []).map(Number),
      statut: d.statut,
      organisateurId: d.organisateurId ? Number(d.organisateurId) : undefined,
    };
  }

  ajouterEvenement(d) { return this.appeler('post', '/evenements', this.corpsEvenement(d)); }
  modifierEvenement(id, d) { return this.appeler('put', `/evenements/${id}`, this.corpsEvenement(d)); }
  changerStatut(id, statut) { return this.appeler('patch', `/evenements/${id}/statut`, { statut }); }
  supprimerEvenement(id) { return this.appeler('delete', `/evenements/${id}`); }

  getTousEvenements() { return [...this.evenements]; }
  getEvenementParId(id) { return this.evenements.find(e => e.id === id); }

  rechercherEvenements(terme) {
    const t = terme.trim().toLowerCase();
    return this.evenements.filter(e =>
      e.titre.toLowerCase().includes(t) || e.type.toLowerCase().includes(t)
    );
  }

  coutPour(salleId, prestataireIds = []) {
    const salle = this.getSalleParId(Number(salleId));
    const prestataires = prestataireIds
      .map(id => this.getPrestataireParId(Number(id)))
      .filter(Boolean)
      .reduce((t, p) => t + p.tarif, 0);
    return (salle ? salle.tarif : 0) + prestataires;
  }

  // validation immédiate côté navigateur (le serveur refait les mêmes contrôles)
  validerEvenement(d, ignoreId = null) {
    const erreurs = {};
    if (!d.titre || !d.titre.trim()) erreurs.titre = 'Le titre est obligatoire';
    if (!d.type || !d.type.trim()) erreurs.type = "Précisez le type d'événement";
    if (!d.date) erreurs.date = 'La date est obligatoire';
    else if (ignoreId === null && joursRestants(d.date) < 0) erreurs.date = 'La date est déjà passée';

    const nb = Number(d.nbInvites);
    const dejaInvites = ignoreId === null ? 0 : this.getInvitesParEvenement(ignoreId).length;
    if (d.nbInvites === '' || !Number.isInteger(nb) || nb <= 0) erreurs.nbInvites = "Nombre d'invités invalide";
    else if (nb < dejaInvites) erreurs.nbInvites = `${dejaInvites} invités sont déjà enregistrés`;

    const budget = Number(d.budgetPrevu);
    if (d.budgetPrevu === '' || isNaN(budget) || budget <= 0) erreurs.budgetPrevu = 'Budget invalide';

    if (!d.salleId) {
      erreurs.salleId = 'Choisissez une salle';
    } else {
      const salle = this.getSalleParId(Number(d.salleId));
      if (!salle) erreurs.salleId = 'Salle introuvable';
      else if (!erreurs.nbInvites && nb > salle.capacite) erreurs.salleId = `Capacité insuffisante (${salle.capacite} places)`;
      else if (d.date && d.statut !== 'Annulé' && !salle.verifierDisponibilite(d.date, ignoreId)) {
        erreurs.salleId = 'Salle déjà réservée à cette date';
      } else if (!erreurs.budgetPrevu && salle.tarif > budget) {
        erreurs.salleId = 'Cette salle dépasse votre budget';
      }
    }

    if (!erreurs.budgetPrevu && !erreurs.salleId && d.salleId) {
      const total = this.coutPour(d.salleId, d.prestataireIds);
      if (total > budget) erreurs.cout = `Le coût total (${total.toLocaleString('fr-FR')} DH) dépasse le budget (${budget.toLocaleString('fr-FR')} DH)`;
    }
    return erreurs;
  }

  // « Terminé » n'est possible que si TOUS les prestataires associés ont confirmé ET qu'au moins un invité a confirmé sa présence.
  // Retourne la liste des conditions non remplies (le serveur applique la même règle).
  getBlocagesTerminaison(evenement) {
    const blocages = [];
    const nonConfirmes = evenement.prestataireIds.length - evenement.prestatairesConfirmes.length;
    if (nonConfirmes > 0) blocages.push(`${nonConfirmes} prestataire(s) à confirmer`);
    if (!this.getInvitesParEvenement(evenement.id).some(i => i.statutRSVP === 'Présent')) blocages.push('aucun invité présent');
    return blocages;
  }

  // ---------- Salles ----------
  getSalles() { return [...this.salles]; }
  getSalleParId(id) { return this.salles.find(s => s.id === id); }
  getEvenementsParSalle(salleId) { return this.evenements.filter(e => e.salleId === salleId); }

  // salles libres à cette date ET assez grandes pour le nombre d'invités
  getSallesDisponibles(nbInvites, date, ignoreId = null) {
    return this.salles.filter(s => s.capacite >= nbInvites && s.verifierDisponibilite(date, ignoreId));
  }

  corpsSalle(d, methode) {
    return versFormData({
      nom: d.nom, capacite: d.capacite, adresse: d.adresse, tarif: d.tarif,
      photo: d.photo instanceof Blob ? d.photo : undefined,
      retirerPhoto: d.retirerPhoto ? '1' : undefined,
      _method: methode,
    });
  }
  ajouterSalle(d) { return this.appeler('post', '/admin/salles', this.corpsSalle(d)); }
  // PUT + fichier : on envoie un POST avec _method=PUT (limitation de PHP pour multipart)
  modifierSalle(id, d) { return this.appeler('post', `/admin/salles/${id}`, this.corpsSalle(d, 'PUT')); }
  supprimerSalle(id) { return this.appeler('delete', `/admin/salles/${id}`); }

  // ---------- Prestataires ----------
  getPrestataires() { return [...this.prestataires]; }
  getPrestataireParId(id) { return this.prestataires.find(p => p.id === id); }
  getEvenementsParPrestataire(prestataireId) {
    return this.evenements.filter(e => e.prestataireIds.includes(prestataireId));
  }

  corpsPrestataire(d, methode) {
    return versFormData({
      nom: d.nom, service: d.service, telephone: d.telephone, tarif: d.tarif,
      description: d.description, inclus: d.inclus, specialites: d.specialites, options: d.options,
      email: d.email || undefined, motDePasse: d.motDePasse || undefined,
      photo: d.photo instanceof Blob ? d.photo : undefined,
      retirerPhoto: d.retirerPhoto ? '1' : undefined,
      _method: methode,
    });
  }
  ajouterPrestataire(d) { return this.appeler('post', '/admin/prestataires', this.corpsPrestataire(d)); }
  modifierPrestataire(id, d) { return this.appeler('post', `/admin/prestataires/${id}`, this.corpsPrestataire(d, 'PUT')); }

  // « Mon profil » (acteur Prestataire) : le serveur ne modifie que le profil du compte connecté
  mettreAJourProfil(d) {
    return this.appeler('post', '/mon-profil', versFormData({
      nomComplet: d.nomComplet, entreprise: d.entreprise, email: d.email, telephone: d.telephone,
      description: d.description, inclus: d.inclus, specialites: d.specialites, options: d.options,
      photo: d.photo instanceof Blob ? d.photo : undefined,
      retirerPhoto: d.retirerPhoto ? '1' : undefined,
    }));
  }
  supprimerPrestataire(id) { return this.appeler('delete', `/admin/prestataires/${id}`); }

  // cas d'utilisation « Confirmer sa prestation » (acteur Prestataire)
  confirmerPrestation(evenementId) { return this.appeler('post', `/prestations/${evenementId}/confirmer`); }

  // ---------- Organisateurs (administration) ----------
  getOrganisateurs() { return [...this.organisateurs]; }
  ajouterOrganisateur(d) { return this.appeler('post', '/admin/organisateurs', d); }
  modifierOrganisateur(id, d) { return this.appeler('put', `/admin/organisateurs/${id}`, d); }
  supprimerOrganisateur(id) { return this.appeler('delete', `/admin/organisateurs/${id}`); }

  // ---------- Invités ----------
  getInvitesParEvenement(evenementId) { return this.invites.filter(i => i.evenementId === evenementId); }

  getDerniersInvites(n = 5) {
    return [...this.invites]
      .sort((a, b) => b.id - a.id)
      .slice(0, n)
      .map(i => {
        const e = this.getEvenementParId(i.evenementId);
        return { id: i.id, nom: i.nom, statutRSVP: i.statutRSVP, titreEvenement: e ? e.titre : '' };
      });
  }

  ajouterInvite(evenementId, nom, email) {
    return this.appeler('post', `/evenements/${evenementId}/invites`, { nom: nom.trim(), email: email.trim() });
  }
  envoyerInvitation(inviteId) { return this.appeler('patch', `/invites/${inviteId}/envoyer`); }
  envoyerToutesLesInvitations(evenementId) { return this.appeler('post', `/evenements/${evenementId}/invites/envoyer-toutes`); }
  enregistrerReponse(inviteId, reponse) { return this.appeler('patch', `/invites/${inviteId}/reponse`, { reponse }); }
  supprimerInvite(inviteId) { return this.appeler('delete', `/invites/${inviteId}`); }

  // ---------- Statistiques (calculées sur les données visibles par l'utilisateur) ----------
  getStatistiques() {
    const parStatut = {};
    STATUTS.forEach(s => { parStatut[s] = 0; });
    this.evenements.forEach(e => { parStatut[e.statut] += 1; });

    const actifs = this.evenements.filter(e => e.statut !== 'Annulé');
    const engages = new Set();
    let confirmations = 0;
    actifs.forEach(e => { e.prestataireIds.forEach(id => engages.add(id)); confirmations += e.prestatairesConfirmes.length; });
    return {
      prestatairesEngages: engages.size,
      prestatairesConfirmes: confirmations,
      total: this.evenements.length,
      parStatut,
      budgetPrevu: actifs.reduce((t, e) => t + e.budgetPrevu, 0),
      budgetDepense: actifs.reduce((t, e) => t + e.budgetDepense, 0),
      invites: this.invites.length,
      presents: this.invites.filter(i => i.statutRSVP === 'Présent').length,
    };
  }
}

export default GestionEvenementsService;
