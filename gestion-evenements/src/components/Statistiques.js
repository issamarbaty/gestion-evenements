import React from 'react';
import { formaterDH } from '../utils/format';

const Statistiques = ({ stats }) => (
  <section className="stats-grille">
    <div className="stat-tuile">
      <span className="stat-label">Événements</span>
      <span className="stat-valeur">{stats.total}</span>
      <span className="stat-sous">{stats.parStatut['En cours']} en cours · {stats.parStatut['Planifié']} planifiés</span>
    </div>
    <div className="stat-tuile">
      <span className="stat-label">Prix total engagé</span>
      <span className="stat-valeur">{formaterDH(stats.budgetPrevu)}</span>
      <span className="stat-sous">Hors événements annulés</span>
    </div>
    <div className="stat-tuile">
      <span className="stat-label">Coût actuel</span>
      <span className="stat-valeur">{formaterDH(stats.budgetDepense)}</span>
      <span className="stat-sous">Écart : {formaterDH(stats.budgetDepense - stats.budgetPrevu)}</span>
    </div>
    <div className="stat-tuile">
      <span className="stat-label">Invités</span>
      <span className="stat-valeur">{stats.invites}</span>
      <span className="stat-sous">{stats.presents} présent(s)</span>
    </div>
  </section>
);

export default Statistiques;
