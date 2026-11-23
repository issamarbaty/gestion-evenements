import React, { useState } from 'react';
import { formaterDate, formaterDH } from '../utils/format';

const CLASSES_STATUT = {
  'Planifié': 'statut-planifie',
  'En cours': 'statut-encours',
  'Terminé': 'statut-termine',
};

// Espace de l'acteur "Prestataire" : cas d'utilisation "Confirmer sa prestation"
const PagePrestations = ({ gestion, onChange }) => {
  const prestataires = gestion.getPrestataires();
  const [prestataireId, setPrestataireId] = useState(null);
  const prestataire = prestataires.find(p => p.id === prestataireId) || prestataires[0];

  if (!prestataire) {
    return (
      <div className="app-container page">
        <header className="page-header"><h1>Mes prestations</h1><p>Aucun prestataire enregistré.</p></header>
      </div>
    );
  }

  const evenements = gestion.getEvenementsParPrestataire(prestataire.id)
    .filter(e => e.statut !== 'Annulé')
    .sort((a, b) => a.date.localeCompare(b.date));

  const confirmer = (evenementId) => {
    gestion.confirmerPrestation(evenementId, prestataire.id);
    onChange();
  };

  return (
    <div className="app-container page">
      <header className="page-header">
        <h1>Mes prestations</h1>
        <p>Consultez les événements où vous êtes engagé et confirmez votre prestation.</p>
      </header>

      <div className="champ champ-evenement">
        <label htmlFor="choix-prestataire">Prestataire</label>
        <select id="choix-prestataire" value={prestataire.id} onChange={(e) => setPrestataireId(Number(e.target.value))}>
          {prestataires.map(p => <option key={p.id} value={p.id}>{p.nom} · {p.service}</option>)}
        </select>
      </div>

      <div className="section-header"><h2>Événements ({evenements.length})</h2></div>

      {evenements.length === 0 ? (
        <div className="aucun-evenement"><p>Vous n'êtes engagé sur aucun événement</p></div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr><th>Événement</th><th>Date</th><th>Salle</th><th>Tarif</th><th>Statut</th><th>Confirmation</th></tr>
            </thead>
            <tbody>
              {evenements.map(e => {
                const salle = gestion.getSalleParId(e.salleId);
                const confirme = prestataire.estConfirme(e);
                return (
                  <tr key={e.id}>
                    <td className="cellule-nom">{e.titre}</td>
                    <td>{formaterDate(e.date)}</td>
                    <td>{salle ? salle.nom : '—'}</td>
                    <td>{formaterDH(prestataire.tarif)}</td>
                    <td><span className={`badge-statut ${CLASSES_STATUT[e.statut] || ''}`}>{e.statut}</span></td>
                    <td>
                      {confirme
                        ? <span className="badge-statut statut-encours">Confirmée</span>
                        : <button className="btn btn-primary" onClick={() => confirmer(e.id)}>Confirmer ma prestation</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PagePrestations;
