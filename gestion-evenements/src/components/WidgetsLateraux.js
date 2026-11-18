import React from 'react';
import { formaterDH, formaterDate, joursRestants } from '../utils/format';

const CLASSES_RSVP = {
  'Présent': 'statut-encours',
  'Absent': 'statut-annule',
  'En attente': 'statut-planifie',
};

const initiales = (nom) =>
  nom.split(' ').map(m => m[0]).slice(0, 2).join('').toUpperCase();

const GraphiqueBudget = ({ evenements }) => {
  const donnees = evenements
    .filter(e => e.statut !== 'Annulé')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  if (donnees.length === 0) return <p className="aide">Aucune donnée à afficher.</p>;

  const largeur = 280;
  const hauteur = 150;
  const base = 126;
  const max = Math.max(...donnees.map(e => Math.max(e.budgetPrevu, e.budgetDepense)), 1);
  const groupe = largeur / donnees.length;
  const barre = Math.min(18, groupe / 3);
  const h = (valeur) => Math.max(2, (valeur / max) * (base - 10));

  return (
    <svg
      className="graphique"
      viewBox={`0 0 ${largeur} ${hauteur}`}
      role="img"
      aria-label="Budget prévu et dépenses par événement"
    >
      <line x1="0" x2={largeur} y1={base} y2={base} stroke="#e6e6ea" />
      {donnees.map((e, i) => {
        const x = i * groupe + groupe / 2;
        return (
          <g key={e.id}>
            <rect x={x - barre - 2} y={base - h(e.budgetPrevu)} width={barre} height={h(e.budgetPrevu)} rx="4" fill="#d9d9de" />
            <rect x={x + 2} y={base - h(e.budgetDepense)} width={barre} height={h(e.budgetDepense)} rx="4" fill="#0b0b0c" />
            <text x={x} y={base + 16} textAnchor="middle" fontSize="9.5" fill="#8a8a90">
              {e.titre.length > 9 ? e.titre.slice(0, 8) + '…' : e.titre}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const WidgetsLateraux = ({ gestion }) => {
  const evenements = gestion.getTousEvenements();
  const stats = gestion.getStatistiques();

  const prochains = evenements
    .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const derniers = gestion.getDerniersInvites(4);

  return (
    <>
      <section className="widget">
        <div className="widget-titre">
          <h3>Budget par événement</h3>
          <span className="widget-valeur">{formaterDH(stats.budgetDepense)}</span>
        </div>
        <GraphiqueBudget evenements={[...evenements]} />
        <div className="legende">
          <span><i className="pastille pastille-claire" /> Prévu</span>
          <span><i className="pastille pastille-noire" /> Dépensé</span>
        </div>
      </section>

      <section className="widget">
        <div className="widget-titre">
          <h3>À venir</h3>
          <span className="widget-compteur">{prochains.length}</span>
        </div>
        {prochains.length === 0 && <p className="aide">Aucun événement à venir.</p>}
        {prochains.map(e => (
          <div className="widget-ligne" key={e.id}>
            <div className="widget-texte">
              <strong>{e.titre}</strong>
              <span>{formaterDate(e.date)} · dans {Math.max(0, joursRestants(e.date))} j</span>
            </div>
          </div>
        ))}
      </section>

      <section className="widget">
        <div className="widget-titre">
          <h3>Derniers invités</h3>
          <span className="widget-compteur">{stats.invites}</span>
        </div>
        {derniers.length === 0 && <p className="aide">Aucun invité pour le moment.</p>}
        {derniers.map(i => (
          <div className="widget-ligne" key={i.id}>
            <span className="avatar">{initiales(i.nom)}</span>
            <div className="widget-texte">
              <strong>{i.nom}</strong>
              <span>{i.titreEvenement}</span>
            </div>
            <span className={`badge-statut ${CLASSES_RSVP[i.statutRSVP]}`}>{i.statutRSVP}</span>
          </div>
        ))}
      </section>
    </>
  );
};

export default WidgetsLateraux;
