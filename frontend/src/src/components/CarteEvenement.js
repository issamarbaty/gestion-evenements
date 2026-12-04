import React from 'react';
import Icone from './Icones';
import { formaterDH, formaterDate } from '../utils/format';

const CLASSES_STATUT = {
  'Planifié': 'statut-planifie',
  'En cours': 'statut-encours',
  'Terminé': 'statut-termine',
  'Annulé': 'statut-annule',
};

const pourcentage = (n, total) => (total > 0 ? Math.min(100, Math.round((n / total) * 100)) : 0);

const CarteEvenement = ({ evenement, salle, prestataires, invites, onSupprimer, onChangerStatut, onModifier }) => {
  const jours = evenement.joursRestants();
  const hausse = -evenement.calculerReste(); // > 0 si les tarifs ont augmenté depuis la création
  const actif = evenement.statut === 'Planifié' || evenement.statut === 'En cours';
  const confirmes = evenement.prestatairesConfirmes.length;
  const libelleJours = jours > 0 ? `${jours} j restants` : jours === 0 ? "Aujourd'hui" : 'Passé';

  return (
    <article className="ligne-evenement">
      <div className="ligne-principale">
        <div className="ligne-infos">
          <div className="ligne-badges">
            <span className={`badge-statut ${CLASSES_STATUT[evenement.statut] || ''}`}>
              <i className="point-statut" />{evenement.statut}
            </span>
            <span className="badge-neutre"><Icone nom="horloge" taille={13} />{libelleJours}</span>
            <span className="tag">{evenement.type}</span>
          </div>

          <h3>{evenement.titre}</h3>

          <div className="info-lignes">
            <div className="info-ligne">
              <span className="info-icone"><Icone nom="calendrier" taille={15} /></span>
              <span>{formaterDate(evenement.date)}</span>
            </div>
            <div className="info-ligne">
              <span className="info-icone"><Icone nom="lieu" taille={15} /></span>
              <span>{salle ? `${salle.nom}, ${salle.adresse}` : 'Aucune salle'}</span>
            </div>
          </div>

          <div className="jauges">
            <div className="jauge">
              <div className="jauge-entete"><span>Invités</span><strong>{invites.length} / {evenement.nbInvites}</strong></div>
              <div className="barre barre-sombre"><div className="barre-remplie" style={{ width: `${pourcentage(invites.length, evenement.nbInvites)}%` }} /></div>
            </div>
            <div className="jauge">
              <div className="jauge-entete"><span>Prestataires confirmés</span><strong>{confirmes} / {prestataires.length}</strong></div>
              <div className="barre"><div className="barre-remplie" style={{ width: `${pourcentage(confirmes, prestataires.length)}%` }} /></div>
            </div>
            <div className="jauge">
              <div className="jauge-entete"><span>Budget utilisé</span><strong>{pourcentage(evenement.budgetDepense, evenement.budgetPrevu)}%</strong></div>
              <div className="barre"><div className="barre-remplie" style={{ width: `${pourcentage(evenement.budgetDepense, evenement.budgetPrevu)}%` }} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="ligne-cote">
        <span className={`cote-label ${hausse > 0 ? 'texte-rouge' : ''}`}>{hausse > 0 ? 'Dépassement' : 'Reste du budget'}</span>
        <span className={`cote-montant ${hausse > 0 ? 'texte-rouge' : ''}`}>{formaterDH(Math.abs(evenement.calculerReste()))}</span>
        <span className="cote-label">Coût {formaterDH(evenement.budgetDepense)} sur {formaterDH(evenement.budgetPrevu)}</span>

        {evenement.statut === 'Planifié' && (
          <button className="btn btn-primary" onClick={() => onChangerStatut(evenement.id, 'En cours')}>Démarrer</button>
        )}
        {evenement.statut === 'En cours' && (
          <button className="btn btn-primary" onClick={() => onChangerStatut(evenement.id, 'Terminé')}>Terminer</button>
        )}

        <div className="cote-liens">
          <button className="lien" onClick={() => onModifier(evenement)}>Modifier</button>
          {actif && <button className="lien" onClick={() => onChangerStatut(evenement.id, 'Annulé')}>Annuler</button>}
          <button className="lien lien-danger" onClick={() => onSupprimer(evenement.id)}>Supprimer</button>
        </div>
      </div>
    </article>
  );
};

export default CarteEvenement;
