class Invite {
  constructor(id, evenementId, nom, email, statutRSVP = 'En attente') {
    this.id = id;
    this.evenementId = evenementId;  
    this.nom = nom;
    this.email = email;
    this.statutRSVP = statutRSVP; 
  }
}

export default Invite;
