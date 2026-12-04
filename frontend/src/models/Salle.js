class Salle {
  constructor({ id, nom, capacite, adresse, tarif, reservations = [], photoUrl = null }) {
    this.id = id;
    this.nom = nom;
    this.capacite = capacite;
    this.adresse = adresse;
    this.tarif = tarif;
    this.photoUrl = photoUrl; // photo téléversée par l'administration
    this.reservations = reservations; // [{ evenementId, date, titre }] fournies par l'API
  }

  avec(changements) { return new Salle({ ...this, ...changements }); }

  // + verifierDisponibilite() : la salle est libre à cette date ?
  verifierDisponibilite(date, ignoreId = null) {
    return !this.reservations.some(r => r.date === date && r.evenementId !== ignoreId);
  }
}

export default Salle;
