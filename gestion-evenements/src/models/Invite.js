// statutRSVP : 'Non envoyée' -> 'En attente' -> 'Présent' | 'Absent'
class Invite {
  constructor({ id, evenementId, nom, email, statutRSVP = 'Non envoyée' }) {
    this.id = id;
    this.evenementId = evenementId; // Evenement 1 ◆--- * Invite
    this.nom = nom;
    this.email = email;
    this.statutRSVP = statutRSVP;
  }

  avec(changements) { return new Invite({ ...this, ...changements }); }

  estEnvoyee() { return this.statutRSVP !== 'Non envoyée'; }

  // + envoyerInvitation()
  envoyerInvitation() {
    return this.estEnvoyee() ? this : this.avec({ statutRSVP: 'En attente' });
  }

  // + enregistrerReponse()
  enregistrerReponse(reponse) {
    return this.estEnvoyee() ? this.avec({ statutRSVP: reponse }) : this;
  }
}

export default Invite;
