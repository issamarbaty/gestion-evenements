import Evenement from '../models/Evenement';
import Salle from '../models/Salle';
import Prestataire from '../models/Prestataire';
import Invite from '../models/Invite';
import { dateISO, formaterDH, joursRestants } from '../utils/format';

const CLE_STOCKAGE = 'gestion-evenements-v2';
const REGEX_EMAIL = /^\S+@\S+\.\S+$/;

export const STATUTS = ['Planifié', 'En cours', 'Terminé', 'Annulé'];
export const TYPES = ['Mariage', 'Conférence', 'Anniversaire', 'Séminaire', 'Soirée', 'Autre'];
export const SERVICES = ['Traiteur', 'DJ / Musique', 'Décoration', 'Photographe', 'Sonorisation', 'Sécurité', 'Autre'];

// Service métier : les listes ne sont jamais mutées, on les remplace
// par de nouvelles listes (React détecte ainsi le changement).
class GestionEvenementsService {
  constructor() {
    this.evenements = [];
    this.salles = [];
    this.prestataires = [];
    this.invites = [];
    this.ids = { evenement: 1, salle: 1, prestataire: 1, invite: 1 };
    if (!this.charger()) this.initialiserDonnees();
  }

  // ---------- Persistance ----------
  charger() {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (!brut) return false;
      const d = JSON.parse(brut);
      // on recrée de vraies instances (les méthodes des classes redeviennent disponibles)
      this.evenements = d.evenements.map(o => new Evenement(o));
      this.salles = d.salles.map(o => new Salle(o));
      this.prestataires = d.prestataires.map(o => new Prestataire(o));
      this.invites = d.invites.map(o => new Invite(o));
      this.ids = d.ids;
      return true;
    } catch (e) {
      return false;
    }
  }

  sauvegarder() {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify({
        evenements: this.evenements,
        salles: this.salles,
        prestataires: this.prestataires,
        invites: this.invites,
        ids: this.ids,
      }));
    } catch (e) { /* stockage indisponible */ }
  }

  reinitialiser() {
    try { localStorage.removeItem(CLE_STOCKAGE); } catch (e) { /* ignore */ }
    this.initialiserDonnees();
  }

  getEtat() {
    return { evenements: this.evenements, salles: this.salles, prestataires: this.prestataires, invites: this.invites };
  }

  prochainId(type) { return this.ids[type]++; }

  initialiserDonnees() {
    this.evenements = [];
    this.salles = [];
    this.prestataires = [];
    this.invites = [];
    this.ids = { evenement: 1, salle: 1, prestataire: 1, invite: 1 };

    const atlas = this.ajouterSalle({ nom: 'Salle Atlas', capacite: 200, adresse: 'Agadir, Founty', tarif: 8000 });
    const ocean = this.ajouterSalle({ nom: 'Salle Océan', capacite: 120, adresse: 'Agadir, Corniche', tarif: 5000 });
    this.ajouterSalle({ nom: 'Salle Sahara', capacite: 300, adresse: 'Agadir, Hay Mohammadi', tarif: 12000 });

    const traiteur = this.ajouterPrestataire({ nom: 'Traiteur Al Baraka', service: 'Traiteur', telephone: '0612345678', tarif: 12000 });
    const dj = this.ajouterPrestataire({ nom: 'DJ Atlas Sound', service: 'DJ / Musique', telephone: '0623456789', tarif: 4000 });
    const deco = this.ajouterPrestataire({ nom: 'Fleurs & Déco', service: 'Décoration', telephone: '0634567890', tarif: 3000 });
    const photo = this.ajouterPrestataire({ nom: 'Photo Studio Souss', service: 'Photographe', telephone: '0645678901', tarif: 2500 });
    const sono = this.ajouterPrestataire({ nom: 'Sono Pro', service: 'Sonorisation', telephone: '0656789012', tarif: 3500 });

    const mariage = this.ajouterEvenement({
      titre: 'Mariage Sara & Omar', type: 'Mariage', date: dateISO(30),
      nbInvites: 180, budgetPrevu: 60000, salleId: atlas.id, prestataireIds: [traiteur.id, dj.id, deco.id, photo.id],
    });
    this.ajouterEvenement({
      titre: 'Conférence Tech Souss', type: 'Conférence', date: dateISO(4),
      nbInvites: 100, budgetPrevu: 25000, salleId: ocean.id, prestataireIds: [sono.id],
    });
    this.ajouterEvenement({
      titre: 'Anniversaire Yassine', type: 'Anniversaire', date: dateISO(50),
      nbInvites: 50, budgetPrevu: 10000, salleId: ocean.id, prestataireIds: [deco.id],
    });

    const karim = this.ajouterInvite(mariage.id, 'Karim Benali', 'karim@mail.com').invite;
    const salma = this.ajouterInvite(mariage.id, 'Salma Idrissi', 'salma@mail.com').invite;
    this.ajouterInvite(mariage.id, 'Youssef Amrani', 'youssef@mail.com');
    this.envoyerInvitation(karim.id);
    this.envoyerInvitation(salma.id);
    this.enregistrerReponse(karim.id, 'Présent');
    this.enregistrerReponse(salma.id, 'Absent');

    this.confirmerPrestation(mariage.id, traiteur.id);
    this.confirmerPrestation(mariage.id, dj.id);
  }

  // ---------- Budget ----------
  budgetDe(e) {
    const salle = this.getSalleParId(e.salleId);
    const tarifSalle = salle ? salle.tarif : 0;
    const tarifPrestataires = e.prestataireIds
      .map(id => this.getPrestataireParId(id))
      .filter(Boolean)
      .reduce((total, p) => total + p.tarif, 0);
    return tarifSalle + tarifPrestataires;
  }

  actualiserBudget(e) { return e.avec({ budgetDepense: this.budgetDe(e) }); }

  // coût d'une sélection (salle + prestataires), sans créer d'événement
  coutPour(salleId, prestataireIds = []) {
    const salle = this.getSalleParId(Number(salleId));
    const prestataires = prestataireIds
      .map(id => this.getPrestataireParId(Number(id)))
      .filter(Boolean)
      .reduce((t, p) => t + p.tarif, 0);
    return (salle ? salle.tarif : 0) + prestataires;
  }

  actualiserTousLesBudgets() {
    this.evenements = this.evenements.map(e => this.actualiserBudget(e));
    this.sauvegarder();
  }

  // ---------- Evenements ----------
  getTousEvenements() { return [...this.evenements]; }
  getEvenementParId(id) { return this.evenements.find(e => e.id === id); }

  remplacerEvenement(maj) {
    this.evenements = this.evenements.map(e => (e.id === maj.id ? maj : e));
    this.sauvegarder();
    return maj;
  }

  ajouterEvenement(d) {
    const brut = new Evenement({
      id: this.prochainId('evenement'),
      titre: d.titre.trim(),
      type: d.type,
      date: d.date,
      nbInvites: Number(d.nbInvites),
      budgetPrevu: Number(d.budgetPrevu),
      salleId: Number(d.salleId),
      statut: d.statut || 'Planifié',
      prestataireIds: (d.prestataireIds || []).map(Number),
    });
    const e = this.actualiserBudget(brut);
    this.evenements = e.creer(this.evenements);
    this.sauvegarder();
    return e;
  }

  modifierEvenement(id, d) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    return this.remplacerEvenement(this.actualiserBudget(e.modifier(d)));
  }

  changerStatut(id, statut) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    const actions = {
      'En cours': (x) => x.demarrer(),
      'Terminé': (x) => x.terminer(),
      'Annulé': (x) => x.annuler(),
    };
    return this.remplacerEvenement(actions[statut] ? actions[statut](e) : e.avec({ statut }));
  }

  supprimerEvenement(id) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    this.evenements = e.supprimer(this.evenements);
    this.invites = this.invites.filter(i => i.evenementId !== id); // composition
    this.sauvegarder();
    return e;
  }

  rechercherEvenements(terme) {
    const t = terme.trim().toLowerCase();
    return this.evenements.filter(e =>
      e.titre.toLowerCase().includes(t) || e.type.toLowerCase().includes(t)
    );
  }

  verifierDisponibilite(salleId, date, ignoreId = null) {
    const salle = this.getSalleParId(Number(salleId));
    return salle ? salle.verifierDisponibilite(date, this.evenements, ignoreId) : false;
  }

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
      else if (d.date && d.statut !== 'Annulé' && !salle.verifierDisponibilite(d.date, this.evenements, ignoreId)) {
        erreurs.salleId = 'Salle déjà réservée à cette date';
      } else if (!erreurs.budgetPrevu && salle.tarif > budget) {
        erreurs.salleId = 'Cette salle dépasse votre budget';
      }
    }

    // le coût total (salle + prestataires) ne doit pas dépasser le budget
    if (!erreurs.budgetPrevu && !erreurs.salleId && d.salleId) {
      const total = this.coutPour(d.salleId, d.prestataireIds);
      if (total > budget) erreurs.cout = `Le coût total (${formaterDH(total)}) dépasse le budget (${formaterDH(budget)})`;
    }
    return erreurs;
  }

  // salles libres à cette date ET assez grandes pour le nombre d'invités
  getSallesDisponibles(nbInvites, date, ignoreId = null) {
    return this.salles.filter(s =>
      s.capacite >= nbInvites && s.verifierDisponibilite(date, this.evenements, ignoreId)
    );
  }

  // ---------- Salles ----------
  getSalles() { return [...this.salles]; }
  getSalleParId(id) { return this.salles.find(s => s.id === id); }
  getEvenementsParSalle(salleId) { return this.evenements.filter(e => e.salleId === salleId); }

  ajouterSalle(d) {
    const s = new Salle({ id: this.prochainId('salle'), nom: d.nom, capacite: Number(d.capacite), adresse: d.adresse, tarif: Number(d.tarif) });
    this.salles = [...this.salles, s];
    this.sauvegarder();
    return s;
  }

  modifierSalle(id, d) {
    const s = this.getSalleParId(id);
    if (!s) return { ok: false, raison: 'Salle introuvable.' };
    const maxInvites = Math.max(0, ...this.getEvenementsParSalle(id).map(e => e.nbInvites));
    if (Number(d.capacite) < maxInvites) {
      return { ok: false, raison: `Capacité trop basse : un événement prévoit ${maxInvites} invités.` };
    }
    const maj = s.avec({ nom: d.nom, capacite: Number(d.capacite), adresse: d.adresse, tarif: Number(d.tarif) });
    this.salles = this.salles.map(x => (x.id === id ? maj : x));
    this.actualiserTousLesBudgets();
    return { ok: true, salle: maj };
  }

  supprimerSalle(id) {
    const utilisee = this.getEvenementsParSalle(id).length;
    if (utilisee > 0) return { ok: false, raison: `Cette salle est utilisée par ${utilisee} événement(s).` };
    this.salles = this.salles.filter(s => s.id !== id);
    this.sauvegarder();
    return { ok: true };
  }

  // ---------- Prestataires ----------
  getPrestataires() { return [...this.prestataires]; }
  getPrestataireParId(id) { return this.prestataires.find(p => p.id === id); }
  getEvenementsParPrestataire(prestataireId) {
    return this.evenements.filter(e => e.prestataireIds.includes(prestataireId));
  }

  ajouterPrestataire(d) {
    const p = new Prestataire({ id: this.prochainId('prestataire'), nom: d.nom, service: d.service, telephone: d.telephone, tarif: Number(d.tarif) });
    this.prestataires = [...this.prestataires, p];
    this.sauvegarder();
    return p;
  }

  modifierPrestataire(id, d) {
    const p = this.getPrestataireParId(id);
    if (!p) return null;
    const maj = p.avec({ nom: d.nom, service: d.service, telephone: d.telephone, tarif: Number(d.tarif) });
    this.prestataires = this.prestataires.map(x => (x.id === id ? maj : x));
    this.actualiserTousLesBudgets();
    return maj;
  }

  supprimerPrestataire(id) {
    this.prestataires = this.prestataires.filter(p => p.id !== id);
    this.evenements = this.evenements.map(e => e.avec({
      prestataireIds: e.prestataireIds.filter(pid => pid !== id),
      prestatairesConfirmes: e.prestatairesConfirmes.filter(pid => pid !== id),
    }));
    this.actualiserTousLesBudgets();
  }

  // cas d'utilisation : "Confirmer sa prestation" (acteur Prestataire)
  confirmerPrestation(evenementId, prestataireId) {
    const e = this.getEvenementParId(evenementId);
    const p = this.getPrestataireParId(prestataireId);
    if (!e || !p) return null;
    return this.remplacerEvenement(p.confirmerPrestation(e));
  }

  // ---------- Invités ----------
  getInvitesParEvenement(evenementId) {
    return this.invites.filter(i => i.evenementId === evenementId);
  }

  getDerniersInvites(n = 5) {
    return [...this.invites]
      .sort((a, b) => b.id - a.id)
      .slice(0, n)
      .map(i => {
        const e = this.getEvenementParId(i.evenementId);
        return { id: i.id, nom: i.nom, statutRSVP: i.statutRSVP, titreEvenement: e ? e.titre : '' };
      });
  }

  // validation côté "serveur" : nom, email, doublon, capacité de la salle
  ajouterInvite(evenementId, nom, email) {
    const e = this.getEvenementParId(evenementId);
    if (!e) return { ok: false, raison: 'Événement introuvable.' };
    if (!nom.trim()) return { ok: false, raison: 'Le nom est obligatoire' };
    if (!REGEX_EMAIL.test(email.trim())) return { ok: false, raison: 'Email invalide' };

    const existants = this.getInvitesParEvenement(evenementId);
    if (existants.some(i => i.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, raison: 'Cet email est déjà invité à cet événement' };
    }
    if (existants.length >= e.nbInvites) {
      return { ok: false, raison: `Nombre d'invités prévu atteint (${e.nbInvites})` };
    }
    const inv = new Invite({ id: this.prochainId('invite'), evenementId, nom: nom.trim(), email: email.trim() });
    this.invites = [...this.invites, inv];
    this.sauvegarder();
    return { ok: true, invite: inv };
  }

  remplacerInvite(maj) {
    this.invites = this.invites.map(i => (i.id === maj.id ? maj : i));
    this.sauvegarder();
    return maj;
  }

  envoyerInvitation(inviteId) {
    const inv = this.invites.find(i => i.id === inviteId);
    return inv ? this.remplacerInvite(inv.envoyerInvitation()) : null;
  }

  envoyerToutesLesInvitations(evenementId) {
    this.invites = this.invites.map(i => (i.evenementId === evenementId ? i.envoyerInvitation() : i));
    this.sauvegarder();
  }

  enregistrerReponse(inviteId, reponse) {
    const inv = this.invites.find(i => i.id === inviteId);
    return inv ? this.remplacerInvite(inv.enregistrerReponse(reponse)) : null;
  }

  supprimerInvite(inviteId) {
    this.invites = this.invites.filter(i => i.id !== inviteId);
    this.sauvegarder();
  }

  // ---------- Suivi du budget ----------
  getStatistiques() {
    const parStatut = {};
    STATUTS.forEach(s => { parStatut[s] = 0; });
    this.evenements.forEach(e => { parStatut[e.statut] += 1; });

    const actifs = this.evenements.filter(e => e.statut !== 'Annulé');
    return {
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
