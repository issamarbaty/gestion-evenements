import { joursRestants } from '../utils/format';

// Classe Evenement (diagramme de classe) - objets immuables :
// chaque méthode qui "modifie" retourne une nouvelle instance.
class Evenement {
  constructor({
    id, titre, type, date,
    statut = 'Planifié',
    nbInvites = 0,
    budgetPrevu = 0,
    budgetDepense = 0,
    salleId = null,
    prestataireIds = [],
    prestatairesConfirmes = [],
    organisateurId = null,
    organisateurNom = '',
  }) {
    this.id = id;
    this.titre = titre;
    this.type = type;
    this.date = date;
    this.statut = statut;
    this.nbInvites = nbInvites;
    this.budgetPrevu = budgetPrevu;
    this.budgetDepense = budgetDepense;
    this.salleId = salleId;                             // Salle 1 --- * Evenement
    this.prestataireIds = prestataireIds;               // Evenement * --- * Prestataire (engage)
    this.prestatairesConfirmes = prestatairesConfirmes; // prestataires ayant confirmé
    this.organisateurId = organisateurId;               // User 1 --- * Evenement (créateur)
    this.organisateurNom = organisateurNom;
  }

  avec(changements) { return new Evenement({ ...this, ...changements }); }

  // + creer() : ajoute l'événement à la liste
  creer(liste) { return [...liste, this]; }

  // + modifier()
  modifier(d) {
    const ids = (d.prestataireIds || []).map(Number);
    return this.avec({
      titre: d.titre.trim(),
      type: d.type,
      date: d.date,
      nbInvites: Number(d.nbInvites),
      budgetPrevu: Number(d.budgetPrevu),
      salleId: Number(d.salleId),
      statut: d.statut || this.statut,
      prestataireIds: ids,
      prestatairesConfirmes: this.prestatairesConfirmes.filter(id => ids.includes(id)),
    });
  }

  // + annuler()
  annuler() { return this.avec({ statut: 'Annulé' }); }
  demarrer() { return this.avec({ statut: 'En cours' }); }
  terminer() { return this.avec({ statut: 'Terminé' }); }

  // + supprimer() : retire l'événement de la liste
  supprimer(liste) { return liste.filter(e => e.id !== this.id); }

  // + calculerReste() : float
  calculerReste() { return this.budgetPrevu - this.budgetDepense; }

  joursRestants() { return joursRestants(this.date); }
}

export default Evenement;
