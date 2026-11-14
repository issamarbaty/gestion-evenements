// src/services/GestionEvenementsService.js
import Evenement from '../models/Evenement';
import Salle from '../models/Salle';

class GestionEvenementsService {
  constructor() {
    this.evenements = [];
    this.salles = [];
    this.nextId = 1;
    this.initialiserDonnees();
  }

  initialiserDonnees() {
    this.salles = [
      new Salle(1, 'Salle Atlas', 200, 'Agadir, Founty', 8000),
      new Salle(2, 'Salle Océan', 120, 'Agadir, Corniche', 5000),
      new Salle(3, 'Salle Sahara', 300, 'Agadir, Hay Mohammadi', 12000),
    ];

    this.ajouterEvenement({ titre: 'Mariage Sara & Omar', type: 'Mariage', date: '2026-12-20', nbInvites: 180, budgetPrevu: 60000, budgetDepense: 22000, salleId: 1 });
    this.ajouterEvenement({ titre: 'Conférence Tech Souss', type: 'Conférence', date: '2026-11-25', nbInvites: 100, budgetPrevu: 25000, budgetDepense: 9000, salleId: 2 });
    this.ajouterEvenement({ titre: 'Anniversaire Yassine', type: 'Anniversaire', date: '2027-01-10', nbInvites: 50, budgetPrevu: 8000, budgetDepense: 0, salleId: 2 });
  }

  // CREATE
  ajouterEvenement(d) {
    const nouveau = new Evenement(
      this.nextId++,
      d.titre,
      d.type,
      d.date,
      d.nbInvites,
      d.budgetPrevu,
      d.salleId,
      d.statut || 'Planifié',
      d.budgetDepense || 0
    );
    this.evenements.push(nouveau);
    return nouveau;
  }

  // READ
  getTousEvenements() { return [...this.evenements]; }
  getEvenementParId(id) { return this.evenements.find(e => e.id === id); }
  getSalles() { return [...this.salles]; }
  getSalleParId(id) { return this.salles.find(s => s.id === id); }

  // UPDATE
  modifierEvenement(id, donnees) {
    const i = this.evenements.findIndex(e => e.id === id);
    if (i === -1) return null;
    this.evenements[i] = { ...this.evenements[i], ...donnees };
    return this.evenements[i];
  }

  changerStatut(id, nouveauStatut) {
    const e = this.getEvenementParId(id);
    if (!e) return null;
    e.statut = nouveauStatut;
    return e;
  }

  // DELETE
  supprimerEvenement(id) {
    const i = this.evenements.findIndex(e => e.id === id);
    return i !== -1 ? this.evenements.splice(i, 1)[0] : null;
  }

  // Recherche
  rechercherEvenements(terme) {
    const t = terme.toLowerCase();
    return this.evenements.filter(e =>
      e.titre.toLowerCase().includes(t) || e.type.toLowerCase().includes(t)
    );
  }
}

export default GestionEvenementsService;
