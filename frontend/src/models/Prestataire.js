class Prestataire {
  constructor({ id, nom, service, telephone, tarif, userId = null, compte = null, photoUrl = null, description = null, inclus = null, specialites = null, options = null }) {
    this.id = id;
    this.nom = nom;
    this.service = service;
    this.telephone = telephone;
    this.tarif = tarif;
    this.photoUrl = photoUrl;
    this.description = description;   // présentation des services
    this.inclus = inclus;             // prestations incluses (une par ligne)
    this.specialites = specialites;   // spécialités (une par ligne)
    this.options = options;           // options disponibles (une par ligne)
    this.userId = userId; // compte de connexion (s'il existe)
    this.compte = compte; // email du compte (visible par l'administration)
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
