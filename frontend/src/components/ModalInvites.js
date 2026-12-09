import React, { useState } from 'react';
import Modal from './Modal';

const CLASSES_RSVP = { 'Présent': 'statut-sombre', 'Absent': 'statut-invite-absent', 'En attente': 'statut-termine', 'Non envoyée': 'statut-annule' };

// Gestion des invités d'UN événement (envoi des invitations, enregistrement des réponses).
// La présence confirmée d'au moins un invité est l'une des conditions pour passer l'événement à « Terminé ».
const ModalInvites = ({ gestion, evenementId, onChange, onClose }) => {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [erreur, setErreur] = useState('');
  const evenement = gestion.getEvenementParId(evenementId);
  if (!evenement) return null;

  const invites = gestion.getInvitesParEvenement(evenement.id);
  const presents = invites.filter(i => i.statutRSVP === 'Présent').length;
  const absents = invites.filter(i => i.statutRSVP === 'Absent').length;
  const enAttente = invites.filter(i => i.statutRSVP === 'En attente').length;
  const nonEnvoyees = invites.filter(i => !i.estEnvoyee()).length;
  const blocages = gestion.getBlocagesTerminaison(evenement);

  const ajouter = async (e) => {
    e.preventDefault();
    const res = await gestion.ajouterInvite(evenement.id, nom, email);
    if (!res.ok) { setErreur(res.raison); return; }
    setNom(''); setEmail(''); setErreur('');
    await onChange();
  };

  const action = async (fn) => {
    const res = await fn();
    if (res && !res.ok) window.alert(res.raison);
    await onChange();
  };

  return (
    <Modal large titre={`Invités · ${evenement.titre}`} onClose={onClose}>
      <div className="mini-stats">
        <div><strong>{invites.length}</strong><span>sur {evenement.nbInvites} prévus</span></div>
        <div><strong>{presents}</strong><span>présent(s)</span></div>
        <div><strong>{absents}</strong><span>absent(s)</span></div>
        <div><strong>{enAttente}</strong><span>en attente</span></div>
      </div>

      {(evenement.statut === 'Planifié' || evenement.statut === 'En cours') && (
        <div className={`info-statut ${blocages.length === 0 ? 'info-statut-ok' : ''}`}>
          {blocages.length === 0
            ? "Conditions remplies : l'événement peut être terminé."
            : `Pour terminer l'événement : tous les prestataires doivent confirmer et au moins un invité doit être présent. Il manque : ${blocages.join(' · ')}.`}
        </div>
      )}

      <form className="ajout-invite" onSubmit={ajouter} noValidate>
        <input type="text" placeholder="Nom de l'invité" value={nom} onChange={(e) => setNom(e.target.value)} aria-label="Nom de l'invité" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email de l'invité" />
        <button type="submit" className="btn btn-primary">Ajouter</button>
      </form>
      {erreur && <p className="erreur erreur-ligne">{erreur}</p>}

      {nonEnvoyees > 0 && (
        <div style={{ margin: '8px 0' }}>
          <button className="btn btn-warning" onClick={() => action(() => gestion.envoyerToutesLesInvitations(evenement.id))}>
            Envoyer toutes les invitations ({nonEnvoyees})
          </button>
        </div>
      )}

      {invites.length === 0 ? (
        <div className="aucun-evenement"><p>Aucun invité pour cet événement</p></div>
      ) : (
        <div className="tableau-conteneur" style={{ marginTop: 12 }}>
          <table className="tableau">
            <thead><tr><th>Nom</th><th>Email</th><th>Réponse</th><th></th></tr></thead>
            <tbody>
              {invites.map(i => (
                <tr key={i.id}>
                  <td className="cellule-nom">{i.nom}</td>
                  <td>{i.email}</td>
                  <td><span className={`badge-statut ${CLASSES_RSVP[i.statutRSVP]}`}>{i.statutRSVP}</span></td>
                  <td>
                    <div className="cellule-actions">
                      {!i.estEnvoyee() && <button className="btn btn-primary" onClick={() => action(() => gestion.envoyerInvitation(i.id))}>Envoyer</button>}
                      {i.estEnvoyee() && i.statutRSVP !== 'Présent' && <button className="btn btn-success" onClick={() => action(() => gestion.enregistrerReponse(i.id, 'Présent'))}>Présent</button>}
                      {i.estEnvoyee() && i.statutRSVP !== 'Absent' && <button className="btn btn-warning" onClick={() => action(() => gestion.enregistrerReponse(i.id, 'Absent'))}>Absent</button>}
                      <button className="btn btn-danger" onClick={() => action(() => gestion.supprimerInvite(i.id))}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
};

export default ModalInvites;
