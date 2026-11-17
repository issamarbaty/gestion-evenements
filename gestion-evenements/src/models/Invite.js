class Invite {
  constructor(id, evenementId, nom, email, statutRSVP = 'En attente', invitationEnvoyee = false) {
    this.id = id;
    this.evenementId = evenementId; 
    this.nom = nom;
    this.email = email;
    this.statutRSVP = statutRSVP;  
    this.invitationEnvoyee = invitationEnvoyee;
  }

  envoyerInvitation() { this.invitationEnvoyee = true; }
  enregistrerReponse(reponse) { this.statutRSVP = reponse; }
}

export default Invite;
