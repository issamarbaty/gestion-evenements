import React from 'react';
import CarteEvenement from './CarteEvenement';

const ListeEvenements = ({ evenements, gestion, onSupprimer, onChangerStatut }) => {
  if (evenements.length === 0) {
    return (
      <div className="aucun-evenement">
        <p>Aucun événement trouvé</p>
      </div>
    );
  }

  return (
    <div className="liste-evenements">
      <h2>Mes événements ({evenements.length})</h2>
      <div className="grille-evenements">
        {evenements.map(ev => (
          <CarteEvenement
            key={ev.id}
            evenement={ev}
            salle={gestion.getSalleParId(ev.salleId)}
            onSupprimer={onSupprimer}
            onChangerStatut={onChangerStatut}
          />
        ))}
      </div>
    </div>
  );
};

export default ListeEvenements;
