import React from 'react';
import Icone from './Icones';
import { formaterDH, formaterDate } from '../utils/format';

const CLASSES_STATUT = {
  'Planifié': 'statut-planifie',
  'En cours': 'statut-encours',
  'Terminé': 'statut-termine',
  'Annulé': 'statut-annule',
};

const CarteEvenement = ({ evenement, salle, prestataires, invites, onSupprimer, onChangerStatut, onModifier }) => {
  const jours = evenement.joursRestants();
  const hausse = -evenement.calculerReste(); // > 0 si les tarifs ont augmenté depuis la création
  const progression = evenement.nbInvites > 0
    ? Math.min(100, Math.round((invites.length / evenement.nbInvites) * 100))
    : 0;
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
            <span><em>Invités</em> {invites.length} / {evenement.nbInvites}</span>
            <span><em>Prestataires</em> {evenement.prestatairesConfirmes.length}/{prestataires.length} confirmé(s)</span>
          </div>

          <div className="barre" title={`${progression}% des invités ajoutés`}>
            <div className="barre-remplie" style={{ width: `${progression}%` }} />
          </div>
        </div>
      </div>

      <div className="ligne-cote">
        <span className={`badge-statut badge-cote ${CLASSES_STATUT[evenement.statut] || ''}`}>{evenement.statut}</span>
        <span className="cote-label">Prix total</span>
        <span className="cote-montant">{formaterDH(evenement.budgetDepense)}</span>
        {hausse > 0 && <span className="cote-label texte-rouge">+{formaterDH(hausse)} (hausse des tarifs)</span>}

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
