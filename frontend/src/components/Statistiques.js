import React from 'react';
import Icone from './Icones';
import { formaterDH } from '../utils/format';

export const Tuile = ({ label, valeur, sous, icone, accent, pct }) => (
  <div className="stat-tuile">
    <div className="stat-entete">
      <span className="stat-label">{label}</span>
      <span className={`stat-icone ${accent ? '' : 'stat-icone-neutre'}`}><Icone nom={icone} taille={15} /></span>
    </div>
    <span className="stat-valeur">{valeur}</span>
    {pct !== undefined && (
      <div className="barre"><div className="barre-remplie" style={{ width: `${pct}%` }} /></div>
    )}
    <span className="stat-sous">{sous}</span>
  </div>
);

const Statistiques = ({ stats }) => {
  const pctCout = stats.budgetPrevu > 0 ? Math.min(100, Math.round((stats.budgetDepense / stats.budgetPrevu) * 100)) : 0;
  return (
    <section className="stats-grille">
      <Tuile label="Événements" icone="calendrier" valeur={stats.total}
        sous={`${stats.parStatut['En cours']} en cours · ${stats.parStatut['Planifié']} planifiés`} />
      <Tuile label="Budget total" icone="billets" accent valeur={formaterDH(stats.budgetPrevu)}
        sous="Hors événements annulés" />
      <Tuile label="Dépenses" icone="horloge" valeur={formaterDH(stats.budgetDepense)} pct={pctCout}
        sous={`Reste : ${formaterDH(stats.budgetPrevu - stats.budgetDepense)}`} />
      <Tuile label="Prestataires engagés" icone="equipe" valeur={stats.prestatairesEngages}
        sous={`${stats.prestatairesConfirmes} confirmation(s) reçue(s)`} />
    </section>
  );
};

export default Statistiques;
