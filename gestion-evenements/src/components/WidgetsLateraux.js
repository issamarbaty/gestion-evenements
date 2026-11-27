import React from 'react';
import Icone from './Icones';
import { formaterDH } from '../utils/format';

const CLASSES_RSVP = {
  'Présent': 'statut-sombre',
  'Absent': 'statut-planifie',
  'En attente': 'statut-termine',
  'Non envoyée': 'statut-annule',
};
const COULEURS_STATUT = { 'Planifié': '#DC2626', 'En cours': '#0F172A', 'Terminé': '#94A3B8', 'Annulé': '#CBD5E1' };

const initiales = (nom) => nom.split(' ').map(m => m[0]).slice(0, 2).join('').toUpperCase();

const Donut = ({ parStatut, total }) => {
  const R = 42;
  const C = 2 * Math.PI * R;
  let decalage = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" role="img" aria-label="Répartition des événements par statut">
        <circle cx="60" cy="60" r={R} fill="none" stroke="#F1F5F9" strokeWidth="14" />
        {total > 0 && Object.keys(parStatut).map(s => {
          const part = (parStatut[s] / total) * C;
          const cercle = (
            <circle key={s} cx="60" cy="60" r={R} fill="none" stroke={COULEURS_STATUT[s]} strokeWidth="14"
              strokeDasharray={`${part} ${C - part}`} strokeDashoffset={-decalage} transform="rotate(-90 60 60)" />
          );
          decalage += part;
          return cercle;
        })}
        <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0F172A">{total}</text>
        <text x="60" y="74" textAnchor="middle" fontSize="9" fill="#64748B">événements</text>
      </svg>
      <ul className="donut-legende">
        {Object.keys(parStatut).map(s => (
          <li key={s}><i className="pastille" style={{ background: COULEURS_STATUT[s] }} />{s} <strong>{parStatut[s]}</strong></li>
        ))}
      </ul>
    </div>
  );
};

const GraphiquePrix = ({ evenements }) => {
  const donnees = evenements.filter(e => e.statut !== 'Annulé').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  if (donnees.length === 0) return <p className="aide">Aucune donnée à afficher.</p>;

  const largeur = 280, hauteur = 150, base = 126;
  const max = Math.max(...donnees.map(e => e.budgetDepense), 1);
  const groupe = largeur / donnees.length;
  const barre = Math.min(26, groupe / 2);
  const h = (valeur) => Math.max(3, (valeur / max) * (base - 14));

  return (
    <svg className="graphique" viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label="Prix total par événement">
      <line x1="0" x2={largeur} y1={base} y2={base} stroke="#E2E8F0" />
      {donnees.map((e, i) => {
        const x = i * groupe + groupe / 2;
        return (
          <g key={e.id}>
            <rect x={x - barre / 2} y={base - h(e.budgetDepense)} width={barre} height={h(e.budgetDepense)} rx="6" fill="#DC2626" />
            <text x={x} y={base + 16} textAnchor="middle" fontSize="9.5" fill="#64748B">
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
  const derniers = gestion.getDerniersInvites(4);

  const alertes = evenements
    .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
    .flatMap(e => {
      const liste = [];
      const nonConf = e.prestataireIds.length - e.prestatairesConfirmes.length;
      if (nonConf > 0) liste.push({ cle: `p${e.id}`, couleur: 'orange', texte: `${nonConf} prestataire(s) à confirmer`, titre: e.titre });
      const nonEnv = gestion.getInvitesParEvenement(e.id).filter(i => !i.estEnvoyee()).length;
      if (nonEnv > 0) liste.push({ cle: `i${e.id}`, couleur: 'rouge', texte: `${nonEnv} invitation(s) non envoyée(s)`, titre: e.titre });
      return liste;
    })
    .slice(0, 4);

  return (
    <>
      <section className="widget">
        <div className="widget-titre"><h3>Répartition par statut</h3></div>
        <Donut parStatut={stats.parStatut} total={stats.total} />
      </section>

      <section className="widget">
        <div className="widget-titre">
          <h3>Prix par événement</h3>
          <span className="widget-valeur">{formaterDH(stats.budgetDepense)}</span>
        </div>
        <GraphiquePrix evenements={[...evenements]} />
      </section>

      <section className="widget widget-alertes">
        <div className="widget-titre"><h3>Alertes</h3><span className="widget-compteur">{alertes.length}</span></div>
        {alertes.length === 0 && <p className="aide">Rien à signaler.</p>}
        {alertes.map(a => (
          <div className="widget-ligne" key={a.cle}>
            <span className="alerte-icone"><Icone nom="alerte" taille={16} /></span>
            <div className="widget-texte"><strong>{a.texte}</strong><span>{a.titre}</span></div>
          </div>
        ))}
      </section>

      <section className="widget">
        <div className="widget-titre"><h3>Derniers invités</h3><span className="widget-compteur">{stats.invites}</span></div>
        {derniers.length === 0 && <p className="aide">Aucun invité pour le moment.</p>}
        {derniers.map(i => (
          <div className="widget-ligne" key={i.id}>
            <span className="avatar">{initiales(i.nom)}</span>
            <div className="widget-texte"><strong>{i.nom}</strong><span>{i.titreEvenement}</span></div>
            <span className={`badge-statut ${CLASSES_RSVP[i.statutRSVP]}`}>{i.statutRSVP}</span>
          </div>
        ))}
      </section>
    </>
  );
};

export default WidgetsLateraux;
