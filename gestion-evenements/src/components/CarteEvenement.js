import React from 'react';
const CarteEvenement = ({ evenement, salle, onSupprimer, onChangerStatut }) => {
  const getClasseStatut = (statut) => {
    const classes = {
      'Planifié': 'statut-planifie',
      'En cours': 'statut-encours',
      'Terminé': 'statut-termine',
      'Annulé': 'statut-annule',
    };
    return classes[statut] || 'statut-default';
  };
  const jours = Math.ceil((new Date(evenement.date) - new Date()) / 86400000);
  const reste = evenement.budgetPrevu - evenement.budgetDepense;
  return (
    <div className="carte-evenement">
      <div className="carte-top">
        <span className="eyebrow">{evenement.type}</span>
        <span className={`badge-statut ${getClasseStatut(evenement.statut)}`}>
          {evenement.statut}
        </span>
      </div>
      <h3>{evenement.titre}</h3>
      <p className="carte-sous-titre">
        {evenement.date} · {jours > 0 ? `dans ${jours} jours` : 'passé'}
      </p>

      <div className="carte-details">
        <div className="detail">
          <span className="label">Salle</span>
          <span className="valeur">{salle ? salle.nom : '-'}</span>
        </div>
        <div className="detail">
          <span className="label">Invités</span>
          <span className="valeur">{evenement.nbInvites}</span>
        </div>
        <div className="detail">
          <span className="label">Budget prévu</span>
          <span className="valeur prix">{evenement.budgetPrevu.toLocaleString()} DH</span>
        </div>
        <div className="detail">
          <span className="label">Reste</span>
          <span className="valeur">{reste.toLocaleString()} DH</span>
        </div>
      </div>

      <div className="carte-actions">
        {evenement.statut === 'Planifié' && (
          <button className="btn btn-success" onClick={() => onChangerStatut(evenement.id, 'En cours')}>
            Démarrer
          </button>
        )}
        {evenement.statut === 'En cours' && (
          <button className="btn btn-primary" onClick={() => onChangerStatut(evenement.id, 'Terminé')}>
            Terminer
          </button>
        )}
        {(evenement.statut === 'Planifié' || evenement.statut === 'En cours') && (
          <button className="btn btn-warning" onClick={() => onChangerStatut(evenement.id, 'Annulé')}>
            Annuler
          </button>
        )}
        <button className="btn btn-danger" onClick={() => onSupprimer(evenement.id)}>
          Supprimer
        </button>
      </div>
    </div>
  );
};

export default CarteEvenement;
