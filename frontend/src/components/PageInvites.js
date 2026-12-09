import SelectBas from './SelectBas';
import React, { useState } from 'react';
import { formaterDate } from '../utils/format';

const CLASSES_RSVP = {
  'Présent': 'statut-sombre',
  'Absent': 'statut-invite-absent',
  'En attente': 'statut-termine',
  'Non envoyée': 'statut-annule',
};

const PageInvites = ({ gestion, onChange }) => {
  const evenements = [...gestion.getTousEvenements()].sort((a, b) => a.date.localeCompare(b.date));
  const [evenementId, setEvenementId] = useState(null);
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [erreur, setErreur] = useState('');

  // si rien (ou un événement supprimé) est sélectionné -> premier événement
  const evenement = evenements.find(e => e.id === evenementId) || evenements[0];

  if (!evenement) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Invités</h1>
          <p>Créez d'abord un événement pour gérer ses invités.</p>
        </header>
      </div>
    );
  }

  const invites = gestion.getInvitesParEvenement(evenement.id);
  const presents = invites.filter(i => i.statutRSVP === 'Présent').length;
  const absents = invites.filter(i => i.statutRSVP === 'Absent').length;
  const enAttente = invites.filter(i => i.statutRSVP === 'En attente').length;
  const nonEnvoyees = invites.filter(i => !i.estEnvoyee()).length;

  const ajouter = async (e) => {
    e.preventDefault();
    const res = await gestion.ajouterInvite(evenement.id, nom, email);
    if (!res.ok) { setErreur(res.raison); return; }
    setNom('');
    setEmail('');
    setErreur('');
    await onChange();
  };

  const action = async (fn) => {
    const res = await fn();
    if (res && !res.ok) window.alert(res.raison);
    await onChange();
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Invités</h1>
        <p>Envoyez les invitations et suivez les réponses.</p>
      </header>

      <div className="champ champ-evenement">
        <label htmlFor="choix-evenement">Événement</label>
        <SelectBas id="choix-evenement" value={evenement.id} onChange={(e) => { setEvenementId(Number(e.target.value)); setErreur(''); }}>
          {evenements.map(ev => (
            <option key={ev.id} value={ev.id}>{ev.titre} · {formaterDate(ev.date)}</option>
          ))}
        </SelectBas>
      </div>

      <section className="stats-grille">
        <div className="stat-tuile">
          <span className="stat-label">Invités</span>
          <span className="stat-valeur">{invites.length}</span>
          <span className="stat-sous">{evenement.nbInvites} prévus</span>
        </div>
        <div className="stat-tuile"><span className="stat-label">Présents</span><span className="stat-valeur">{presents}</span></div>
        <div className="stat-tuile"><span className="stat-label">Absents</span><span className="stat-valeur">{absents}</span></div>
        <div className="stat-tuile"><span className="stat-label">En attente</span><span className="stat-valeur">{enAttente}</span></div>
      </section>

      <form className="ajout-invite" onSubmit={ajouter} noValidate>
        <input type="text" placeholder="Nom de l'invité" value={nom} onChange={(e) => setNom(e.target.value)} aria-label="Nom de l'invité" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email de l'invité" />
        <button type="submit" className="btn btn-primary btn-lg">Ajouter</button>
      </form>
      {erreur && <p className="erreur erreur-ligne">{erreur}</p>}

      <div className="section-header">
        <h2>Liste des invités ({invites.length})</h2>
        {nonEnvoyees > 0 && (
          <button className="btn btn-warning btn-lg" onClick={() => action(() => gestion.envoyerToutesLesInvitations(evenement.id))}>
            Envoyer toutes les invitations ({nonEnvoyees})
          </button>
        )}
      </div>

      {invites.length === 0 ? (
        <div className="aucun-evenement"><p>Aucun invité pour cet événement</p></div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Invitation</th><th>Réponse</th><th></th></tr>
            </thead>
            <tbody>
              {invites.map(i => (
                <tr key={i.id}>
                  <td className="cellule-nom">{i.nom}</td>
                  <td>{i.email}</td>
                  <td>{i.estEnvoyee() ? 'Envoyée' : 'Non envoyée'}</td>
                  <td>
                    {i.estEnvoyee()
                      ? <span className={`badge-statut ${CLASSES_RSVP[i.statutRSVP]}`}>{i.statutRSVP}</span>
                      : '—'}
                  </td>
                  <td>
                    <div className="cellule-actions">
                      {!i.estEnvoyee() && (
                        <button className="btn btn-primary" onClick={() => action(() => gestion.envoyerInvitation(i.id))}>Envoyer</button>
                      )}
                      {i.estEnvoyee() && i.statutRSVP !== 'Présent' && (
                        <button className="btn btn-success" onClick={() => action(() => gestion.enregistrerReponse(i.id, 'Présent'))}>Présent</button>
                      )}
                      {i.estEnvoyee() && i.statutRSVP !== 'Absent' && (
                        <button className="btn btn-warning" onClick={() => action(() => gestion.enregistrerReponse(i.id, 'Absent'))}>Absent</button>
                      )}
                      <button className="btn btn-danger btn-texte" onClick={() => action(() => gestion.supprimerInvite(i.id))}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PageInvites;
