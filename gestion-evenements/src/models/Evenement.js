class Evenement {
  constructor(id, titre, type, date, nbInvites, budgetPrevu, salleId, statut = 'Planifié', budgetDepense = 0, prestataireIds = []) {
    this.id = id;
    this.titre = titre;
    this.type = type;  
    this.date = date; 
    this.nbInvites = nbInvites;
    this.budgetPrevu = budgetPrevu;
    this.budgetDepense = budgetDepense; 
    this.salleId = salleId; 
    this.prestataireIds = prestataireIds; 
    this.statut = statut;               
  }

  joursRestants() {
    return Math.ceil((new Date(this.date) - new Date()) / 86400000);
  }
  calculerReste() { return this.budgetPrevu - this.budgetDepense; }
  demarrer() { this.statut = 'En cours'; }
  terminer() { this.statut = 'Terminé'; }
  annuler()  { this.statut = 'Annulé'; }
}

export default Evenement;
