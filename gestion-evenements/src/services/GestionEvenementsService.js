import Evenement from '../models/Evenement';
import Salle from '../models/Salle';
import Prestataire from '../models/Prestataire';
import Invite from '../models/Invite';

const CLE_STOCKAGE = 'gestion-evenements-v1';

export const STATUTS = ['Planifié', 'En cours', 'Terminé', 'Annulé'];
export const TYPES = ['Mariage', 'Conférence', 'Anniversaire', 'Séminaire', 'Soirée', 'Autre'];
export const SERVICES = ['Traiteur', 'DJ / Musique', 'Décoration', 'Photographe', 'Sonorisation', 'Sécurité', 'Autre'];

class GestionEvenementsService {
  constructor() {
    this.evenements = [];
    this.salles = [];
    this.prestataires = [];
    this.invites = [];
    this.ids = { evenement: 1, salle: 1, prestataire: 1, invite: 1 };
    if (!this.charger()) this.initialiserDonnees();
  }

  charger() {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (!brut) return false;
      const d = JSON.parse(brut);
      this.evenements = d.evenements;
      this.salles = d.salles;
      this.prestataires = d.prestataires;
      this.invites = d.invites;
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
    } catch (e) {
    }
  }

  reinitialiser() {
    try { localStorage.removeItem(CLE_STOCKAGE); } catch (e) { /* ignore */ }
    this.initialiserDonnees();
  }

  prochainId(type) { return this.ids[type]++; }

  initialiserDonnees() {
    this.evenements = [];
    this.salles = [];
    this.prestataires = [];
    this.invites = [];
    this.ids = { evenement: 1, salle: 1, prestataire: 1, invite: 1 };

    this.ajouterSalle({ nom: 'Salle Atlas', capacite: 200, adresse: 'Agadir, Founty', tarif: 8000 });
    this.ajouterSalle({ nom: 'Salle Océan', capacite: 120, adresse: 'Agadir, Corniche', tarif: 5000 });
    this.ajouterSalle({ nom: 'Salle Sahara', capacite: 300, adresse: 'Agadir, Hay Mohammadi', tarif: 12000 });

    this.ajouterPrestataire({ nom: 'Traiteur Al Baraka', service: 'Traiteur', telephone: '0612345678', tarif: 12000 });
    this.ajouterPrestataire({ nom: 'DJ Atlas Sound', service: 'DJ / Musique', telephone: '0623456789', tarif: 4000 });
    this.ajouterPrestataire({ nom: 'Fleurs & Déco', service: 'Décoration', telephone: '0634567890', tarif: 3000 });
    this.ajouterPrestataire({ nom: 'Photo Studio Souss', service: 'Photographe', telephone: '0645678901', tarif: 2500 });
    this.ajouterPrestataire({ nom: 'Sono Pro', service: 'Sonorisation', telephone: '0656789012', tarif: 3500 });

    const mariage = this.ajouterEvenement({
      titre: 'Mariage Sara & Omar', type: 'Mariage', date: '2026-12-20',
      nbInvites: 180, budgetPrevu: 60000, salleId: 1, prestataireIds: [1, 2, 3, 4],
    });
    this.ajouterEvenement({
      titre: 'Conférence Tech Souss', type: 'Conférence', date: '2026-11-25',
      nbInvites: 100, budgetPrevu: 25000, salleId: 2, prestataireIds: [5],
    });
    this.ajouterEvenement({
      titre: 'Anniversaire Yassine', type: 'Anniversaire', date: '2027-01-10',
      nbInvites: 50, budgetPrevu: 10000, salleId: 2, prestataireIds: [3],
    });

    this.ajouterInvite(mariage.id, 'Karim Benali', 'karim@mail.com');
    this.ajouterInvite(mariage.id, 'Salma Idrissi', 'salma@mail.com');
    this.ajouterInvite(mariage.id, 'Youssef Amrani', 'youssef@mail.com');
    this.envoyerInvitation(1);
    this.envoyerInvitation(2);
    this.enregistrerReponse(1, 'Présent');
    this.enregistrerReponse(2, 'Absent');
  }

  recalculerBudget(e) {
    const salle = this.getSalleParId(e.salleId);
    const tarifSalle = salle ? salle.tarif : 0;
    const tarifPrestataires = (e.prestataireIds || [])
      .map(id => this.getPrestataireParId(id))
      .filter(Boolean)
      .reduce((total, p) => total + p.tarif, 0);
    e.budgetDepense = tarifSalle + tarifPrestataires;
  }

  recalculerTousLesBudgets() {
    this.evenements.forEach(e => this.recalculerBudget(e));
    this.sauvegarder();
  }

  calculerReste(e) { return e.budgetPrevu - e.budgetDepense; }

  ajouterEvenement(d) {
    const e = new Evenement(
      this.prochainId('evenement'),
      d.titre.trim(),
      d.type,
      d.date,
      Number(d.nbInvites),
      Number(d.budgetPrevu),
      Number(d.salleId),
      d.statut || 'Planifié',
      0,
      (d.prestataireIds || []).map(Number)
    );
    this.recalculerBudget(e);
    this.evenements.push(e);
    this.sauvegarder();
    return e;
  }

  getTousEvenements() { return [...this.evenements]; }
  getEvenementParId(id) { return this.evenements.find(e => e.id === id); }

  modifierEvenement(id, d) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    e.titre = d.titre.trim();
    e.type = d.type;
    e.date = d.date;
    e.nbInvites = Number(d.nbInvites);
    e.budgetPrevu = Number(d.budgetPrevu);
    e.salleId = Number(d.salleId);
    e.statut = d.statut || e.statut;
    e.prestataireIds = (d.prestataireIds || []).map(Number);
    this.recalculerBudget(e);
    this.sauvegarder();
    return e;
  }

  changerStatut(id, nouveauStatut) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    e.statut = nouveauStatut;
    this.sauvegarder();
    return e;
  }

  supprimerEvenement(id) {
    const i = this.evenements.findIndex(e => e.id === id);
    if (i === -1) return null;
    const [supprime] = this.evenements.splice(i, 1);
    this.invites = this.invites.filter(inv => inv.evenementId !== id);
    this.sauvegarder();
    return supprime;
  }

  rechercherEvenements(terme) {
    const t = terme.toLowerCase();
    return this.evenements.filter(e =>
      e.titre.toLowerCase().includes(t) || e.type.toLowerCase().includes(t)
    );
  }

  verifierDisponibilite(salleId, date, ignoreId = null) {
    return !this.evenements.some(e =>
      e.salleId === Number(salleId) &&
      e.date === date &&
      e.id !== ignoreId &&
      e.statut !== 'Annulé'
    );
  }

  validerEvenement(d, ignoreId = null) {
    const erreurs = {};
    if (!d.titre || !d.titre.trim()) erreurs.titre = 'Le titre est obligatoire';
    if (!d.date) erreurs.date = 'La date est obligatoire';

    const nb = Number(d.nbInvites);
    if (d.nbInvites === '' || isNaN(nb) || nb <= 0) erreurs.nbInvites = "Nombre d'invités invalide";

    const budget = Number(d.budgetPrevu);
    if (d.budgetPrevu === '' || isNaN(budget) || budget < 0) erreurs.budgetPrevu = 'Budget invalide';

    if (!d.salleId) {
      erreurs.salleId = 'Choisissez une salle';
    } else {
      const salle = this.getSalleParId(Number(d.salleId));
      if (salle && nb > salle.capacite) {
        erreurs.salleId = `Capacité insuffisante (${salle.capacite} places)`;
      } else if (d.date && !this.verifierDisponibilite(d.salleId, d.date, ignoreId)) {
        erreurs.salleId = 'Salle déjà réservée à cette date';
      }
    }
    return erreurs;
  }

  getSalles() { return [...this.salles]; }
  getSalleParId(id) { return this.salles.find(s => s.id === id); }

  ajouterSalle(d) {
    const s = new Salle(this.prochainId('salle'), d.nom, Number(d.capacite), d.adresse, Number(d.tarif));
    this.salles.push(s);
    this.sauvegarder();
    return s;
  }

  modifierSalle(id, d) {
    const s = this.getSalleParId(id);
    if (!s) return null;
    s.nom = d.nom;
    s.capacite = Number(d.capacite);
    s.adresse = d.adresse;
    s.tarif = Number(d.tarif);
    this.recalculerTousLesBudgets();
    return s;
  }

  supprimerSalle(id) {
    const utilisee = this.getEvenementsParSalle(id).length;
    if (utilisee > 0) {
      return { ok: false, raison: `Cette salle est utilisée par ${utilisee} événement(s).` };
    }
    this.salles = this.salles.filter(s => s.id !== id);
    this.sauvegarder();
    return { ok: true };
  }

  getEvenementsParSalle(salleId) { return this.evenements.filter(e => e.salleId === salleId); }

  getPrestataires() { return [...this.prestataires]; }
  getPrestataireParId(id) { return this.prestataires.find(p => p.id === id); }

  ajouterPrestataire(d) {
    const p = new Prestataire(this.prochainId('prestataire'), d.nom, d.service, d.telephone, Number(d.tarif));
    this.prestataires.push(p);
    this.sauvegarder();
    return p;
  }

  modifierPrestataire(id, d) {
    const p = this.getPrestataireParId(id);
    if (!p) return null;
    p.nom = d.nom;
    p.service = d.service;
    p.telephone = d.telephone;
    p.tarif = Number(d.tarif);
    this.recalculerTousLesBudgets();
    return p;
  }

  supprimerPrestataire(id) {
    this.prestataires = this.prestataires.filter(p => p.id !== id);
    this.evenements.forEach(e => {
      e.prestataireIds = (e.prestataireIds || []).filter(pid => pid !== id);
    });
    this.recalculerTousLesBudgets();
  }

  getEvenementsParPrestataire(prestataireId) {
    return this.evenements.filter(e => (e.prestataireIds || []).includes(prestataireId));
  }

  getInvitesParEvenement(evenementId) {
    return this.invites.filter(i => i.evenementId === evenementId);
  }

  getDerniersInvites(n = 5) {
    return [...this.invites]
      .sort((a, b) => b.id - a.id)
      .slice(0, n)
      .map(i => {
        const e = this.getEvenementParId(i.evenementId);
        return { ...i, titreEvenement: e ? e.titre : '' };
      });
  }

  ajouterInvite(evenementId, nom, email) {
    const inv = new Invite(this.prochainId('invite'), evenementId, nom.trim(), email.trim());
    this.invites.push(inv);
    this.sauvegarder();
    return inv;
  }

  envoyerInvitation(inviteId) {
    const inv = this.invites.find(i => i.id === inviteId);
    if (!inv) return null;
    inv.invitationEnvoyee = true;
    this.sauvegarder();
    return inv;
  }

  envoyerToutesLesInvitations(evenementId) {
    this.getInvitesParEvenement(evenementId).forEach(i => { i.invitationEnvoyee = true; });
    this.sauvegarder();
  }

  enregistrerReponse(inviteId, reponse) {
    const inv = this.invites.find(i => i.id === inviteId);
    if (!inv) return null;
    inv.statutRSVP = reponse;
    this.sauvegarder();
    return inv;
  }

  supprimerInvite(inviteId) {
    this.invites = this.invites.filter(i => i.id !== inviteId);
    this.sauvegarder();
  }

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
