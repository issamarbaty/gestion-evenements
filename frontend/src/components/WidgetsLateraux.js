import React from 'react';
import Icone from './Icones';

export const COULEURS_STATUT = { 'Planifié': '#5E021A', 'En cours': '#DC2626', 'Terminé': '#A8838D', 'Annulé': '#EAD3DA' };

// Alertes réelles : prestataires qui n'ont pas encore confirmé leur prestation
export const calculerAlertes = (gestion) => gestion.getTousEvenements()
  .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
  .flatMap(e => {
    const nonConf = e.prestataireIds.length - e.prestatairesConfirmes.length;
    return nonConf > 0 ? [{ cle: `p${e.id}`, texte: `${nonConf} prestataire(s) à confirmer`, titre: e.titre }] : [];
  });

export const Donut = ({ parStatut, total, libelle = 'ÉVÉNEMENTS' }) => {
  const R = 52;
  const C = 2 * Math.PI * R;
  let decalage = 0;
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label="Répartition par statut">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#F8EFF1" strokeWidth="16" />
        {total > 0 && Object.keys(parStatut).map(s => {
          const part = (parStatut[s] / total) * C;
          const cercle = (
            <circle key={s} cx="70" cy="70" r={R} fill="none" stroke={COULEURS_STATUT[s]} style={{ stroke: COULEURS_STATUT[s] }} strokeWidth="16"
              strokeDasharray={`${part} ${C - part}`} strokeDashoffset={-decalage} transform="rotate(-90 70 70)" />
          );
          decalage += part;
          return cercle;
        })}
        <text x="70" y="72" textAnchor="middle" fontSize="30" fontWeight="700" fill="#171216">{total}</text>
        <text x="70" y="90" textAnchor="middle" fontSize="9" letterSpacing="0.6" fill="#6F5B62">{libelle}</text>
      </svg>
      <ul className="donut-legende">
        {Object.keys(parStatut).map(s => (
          <li key={s}>
            <span><i className="pastille" style={{ background: COULEURS_STATUT[s] }} />{s}</span>
            <strong>{parStatut[s]}{total > 0 ? ` (${Math.round((parStatut[s] / total) * 100)}%)` : ''}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
};

const WidgetsLateraux = ({ gestion }) => {
  const stats = gestion.getStatistiques();
  const alertes = calculerAlertes(gestion).slice(0, 4);

  return (
    <>
      <section className="widget">
        <div className="widget-titre"><h3>Répartition statuts</h3><span className="widget-valeur">Total {stats.total}</span></div>
        <Donut parStatut={stats.parStatut} total={stats.total} />
      </section>

      <section className="alerte-sombre" id="alertes">
        {alertes.length > 0 && <span className="badge-urgent">À traiter</span>}
        <h3>{alertes.length > 0 ? 'Alertes' : 'Tout est à jour'}</h3>
        {alertes.length === 0 ? (
          <p>Aucun prestataire en attente de confirmation.</p>
        ) : (
          <ul>
            {alertes.map(a => (
              <li key={a.cle}><Icone nom="warning" taille={18} /><span>{a.texte}<small>{a.titre}</small></span></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

export default WidgetsLateraux;
