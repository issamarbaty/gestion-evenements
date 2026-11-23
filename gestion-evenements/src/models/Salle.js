class Salle {
  constructor({ id, nom, capacite, adresse, tarif }) {
    this.id = id;
    this.nom = nom;
    this.capacite = capacite;
    this.adresse = adresse;
    this.tarif = tarif;
  }

  avec(changements) { return new Salle({ ...this, ...changements }); }

  // + verifierDisponibilite() : la salle est libre à cette date ?
  verifierDisponibilite(date, evenements, ignoreId = null) {
    return !evenements.some(e =>
      e.salleId === this.id &&
      e.date === date &&
      e.id !== ignoreId &&
      e.statut !== 'Annulé'
    );
  }
}

export default Salle;
