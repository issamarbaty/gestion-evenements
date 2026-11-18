// src/components/CarteEvenement.js
// Une ligne d'événement (style tableau de bord)
import React from 'react';
import Icone from './Icones';
import { formaterDH, formaterDate, joursRestants } from '../utils/format';

const CLASSES_STATUT = {
  'Planifié': 'statut-planifie',
  'En cours': 'statut-encours',
  'Terminé': 'statut-termine',
  'Annulé': 'statut-annule',
};

const CarteEvenement = ({ evenement, salle, prestataires, invites, onSupprimer, onChangerStatut, onModifier }) => {
  const jours = joursRestants(evenement.date);
  const reste = evenement.budgetPrevu - evenement.budgetDepense;
  const pourcentage = evenement.budgetPrevu > 0
    ? Math.min(100, Math.round((evenement.budgetDepense / evenement.budgetPrevu) * 100))
    : 0;
  const depassement = evenement.budgetDepense > evenement.budgetPrevu;
  const actif = evenement.statut === 'Planifié' || evenement.statut === 'En cours';

  return (
    <article className="ligne-evenement">
      <div className="ligne-principale">
        <div className="ligne-icone"><Icone nom="cadeau" taille={22} /></div>

        <div className="ligne-infos">
          <div className="ligne-titre">
            <h3>{evenement.titre}</h3>
            <span className="tag">{evenement.type}</span>
          </div>

          <p className="ligne-sous">
            {salle ? salle.nom : 'Aucune salle'} · {formaterDate(evenement.date)} ·{' '}
            {jours > 0 ? `dans ${jours} jours` : jours === 0 ? "aujourd'hui" : 'passé'}
          </p>

          <div className="ligne-meta">
            <span><em>Budget</em> {formaterDH(evenement.budgetPrevu)}</span>
            <span><em>Invités</em> {invites.length} / {evenement.nbInvites}</span>
            <span><em>Prestataires</em> {prestataires.length}</span>
          </div>

          <div className="barre" title={`${pourcentage}% du budget utilisé`}>
            <div className={`barre-remplie ${depassement ? 'barre-depassement' : ''}`} style={{ width: `${pourcentage}%` }} />
          </div>
        </div>
      </div>

      <div className="ligne-cote">
        <span className={`badge-statut badge-cote ${CLASSES_STATUT[evenement.statut] || ''}`}>
          {evenement.statut}
        </span>
        <span className="cote-label">{depassement ? 'Dépassement' : 'Reste'}</span>
        <span className={`cote-montant ${depassement ? 'texte-rouge' : ''}`}>
          {formaterDH(Math.abs(reste))}
        </span>

        {evenement.statut === 'Planifié' && (
          <button className="btn btn-primary" onClick={() => onChangerStatut(evenement.id, 'En cours')}>
            Démarrer
          </button>
        )}
        {evenement.statut === 'En cours' && (
          <button className="btn btn-primary" onClick={() => onChangerStatut(evenement.id, 'Terminé')}>
            Terminer
          </button>
        )}

        <div className="cote-liens">
          <button className="lien" onClick={() => onModifier(evenement)}>Modifier</button>
          {actif && (
            <button className="lien" onClick={() => onChangerStatut(evenement.id, 'Annulé')}>Annuler</button>
          )}
          <button className="lien lien-danger" onClick={() => onSupprimer(evenement.id)}>Supprimer</button>
        </div>
      </div>
    </article>
  );
};

export default CarteEvenement;
