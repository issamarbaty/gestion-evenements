class Prestataire {
  constructor({ id, nom, service, telephone, tarif }) {
    this.id = id;
    this.nom = nom;
    this.service = service;
    this.telephone = telephone;
    this.tarif = tarif;
  }

  avec(changements) { return new Prestataire({ ...this, ...changements }); }

  estConfirme(evenement) { return evenement.prestatairesConfirmes.includes(this.id); }

  // + confirmerPrestation() : retourne l'événement mis à jour
  confirmerPrestation(evenement) {
    if (!evenement.prestataireIds.includes(this.id) || this.estConfirme(evenement)) return evenement;
    return evenement.avec({ prestatairesConfirmes: [...evenement.prestatairesConfirmes, this.id] });
  }
}

export default Prestataire;
