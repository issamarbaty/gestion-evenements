import React from 'react';
import CarteEvenement from './CarteEvenement';

const ListeEvenements = ({ evenements, gestion, onSupprimer, onChangerStatut, onModifier }) => {
  if (evenements.length === 0) {
    return (
      <div className="aucun-evenement">
        <p>Aucun événement trouvé</p>
      </div>
    );
  }

  return (
    <div className="liste-lignes">
      {evenements.map(ev => (
        <CarteEvenement
          key={ev.id}
          evenement={ev}
          salle={gestion.getSalleParId(ev.salleId)}
          prestataires={(ev.prestataireIds || []).map(id => gestion.getPrestataireParId(id)).filter(Boolean)}
          invites={gestion.getInvitesParEvenement(ev.id)}
          onSupprimer={onSupprimer}
          onChangerStatut={onChangerStatut}
          onModifier={onModifier}
        />
      ))}
    </div>
  );
};

export default ListeEvenements;
