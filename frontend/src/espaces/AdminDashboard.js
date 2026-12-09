import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Tuile } from '../components/Statistiques';
import { Donut } from '../components/WidgetsLateraux';
import Icone from '../components/Icones';
import { formaterDH, formaterDate } from '../utils/format';

const MOIS = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];

// 6 mois (2 passés, le mois courant, 3 à venir) : budget prévu vs coût actuel des événements non annulés
const donneesMensuelles = (evenements) => {
  const base = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(base.getFullYear(), base.getMonth() - 2 + i, 1);
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const du_mois = evenements.filter(e => e.statut !== 'Annulé' && e.date.startsWith(cle));
    return {
      libelle: MOIS[d.getMonth()], courant: i === 2,
      prevu: du_mois.reduce((t, e) => t + e.budgetPrevu, 0),
      cout: du_mois.reduce((t, e) => t + e.budgetDepense, 0),
    };
  });
};

const GraphiqueMensuel = ({ donnees }) => {
  const L = 560, H = 230, base = 190;
  const max = Math.max(...donnees.map(d => Math.max(d.prevu, d.cout)), 1);
  const h = (v) => (v / max) * (base - 20);
  const groupe = L / donnees.length;
  return (
    <svg className="graphique" viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Budget prévu et coût actuel par mois">
      {[0.25, 0.5, 0.75, 1].map(f => <line key={f} x1="0" x2={L} y1={base - (base - 20) * f} y2={base - (base - 20) * f} stroke="#F8EFF1" strokeDasharray="4 4" />)}
      {donnees.map((d, i) => {
        const x = i * groupe + groupe / 2;
        return (
          <g key={d.libelle}>
            <rect x={x - 26} y={base - h(d.prevu)} width="22" height={Math.max(2, h(d.prevu))} rx="4" fill="#EAD3DA" />
            <rect x={x + 2} y={base - h(d.cout)} width="22" height={Math.max(2, h(d.cout))} rx="4" fill="#DC2626" />
            <text x={x} y={base + 22} textAnchor="middle" fontSize="12" fontWeight={d.courant ? 700 : 500} fill={d.courant ? '#171216' : '#6F5B62'}>
              {d.libelle}{d.courant ? ' (en cours)' : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// /admin/dashboard : supervision globale de la plateforme (données réelles)
const AdminDashboard = ({ gestion }) => {
  const navigate = useNavigate();
  const plateforme = gestion.statistiquesPlateforme;
  const organisateurs = gestion.getOrganisateurs();
  const evenements = gestion.getTousEvenements();
  const stats = gestion.getStatistiques();
  const donnees = donneesMensuelles(evenements);

  const parOrganisateur = organisateurs.map(o => {
    const siens = evenements.filter(e => e.organisateurId === o.id);
    return {
      ...o,
      enCours: siens.filter(e => e.statut === 'En cours').length,
      budget: siens.filter(e => e.statut !== 'Annulé').reduce((t, e) => t + e.budgetPrevu, 0),
    };
  });
  const recents = [...evenements].sort((a, b) => b.id - a.id).slice(0, 5);
  const avecCompte = gestion.getPrestataires().filter(p => p.userId).length;

  return (
    <div className="page">
      <div className="bandeau">
        <div>
          <div className="surtitre"><span className="badge badge-navy">Super-admin</span><small>Supervision de la plateforme</small></div>
          <h1 className="titre-page">Supervision centrale</h1>
          <p className="sous-titre">Vue globale des organisateurs, des prestataires et de tous les événements de la plateforme.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/evenements')}><Icone nom="calendrier" taille={18} />Gérer les événements</button>
      </div>

      <section className="stats-grille">
        <Tuile label="Budget engagé" icone="payments" accent valeur={formaterDH(stats.budgetPrevu)} sous="Événements non annulés" />
        <Tuile label="Événements" icone="event" valeur={plateforme ? plateforme.evenements : stats.total} sous={`${stats.parStatut['En cours']} en cours · ${stats.parStatut['Planifié']} planifiés`} />
        <Tuile label="Organisateurs" icone="utilisateur" valeur={plateforme ? plateforme.organisateurs : organisateurs.length} sous="Comptes inscrits" />
        <Tuile label="Prestataires" icone="verified_user" valeur={plateforme ? plateforme.prestataires : gestion.getPrestataires().length} sous={`${avecCompte} avec compte de connexion`} />
      </section>

      <div className="dashboard admin-dashboard-v7">
        <div className="colonne-principale">
          <section className="carte">
            <div className="widget-titre">
              <div><h3 className="carte-titre">Flux budgétaire mensuel</h3><p className="aide">Budget prévu et coût actuel par mois d'événement (DH)</p></div>
              <div className="legende"><span><i className="pastille" style={{ background: '#DC2626' }} />Coût actuel</span><span><i className="pastille" style={{ background: '#EAD3DA' }} />Budget prévu</span></div>
            </div>
            <GraphiqueMensuel donnees={donnees} />
          </section>

          <section className="carte">
            <div className="section-header" style={{ margin: '0 0 16px' }}><h2 className="carte-titre">Événements par organisateur</h2></div>
            {parOrganisateur.length === 0 ? (
              <div className="aucun-evenement"><Icone nom="group_off" /><p>Aucun organisateur inscrit</p></div>
            ) : (
              <div className="tableau-conteneur" style={{ boxShadow: 'none' }}>
                <table className="tableau admin-organisateurs-table">
                  <thead><tr><th>Organisateur</th><th>Événements</th><th>En cours</th><th>Budget engagé</th><th></th></tr></thead>
                  <tbody>
                    {parOrganisateur.map(o => (
                      <tr key={o.id}>
                        <td><span className="cellule-nom">{o.nom}</span><span className="cellule-sous">{o.email}</span></td>
                        <td>{o.nbEvenements}</td>
                        <td>{o.enCours}</td>
                        <td>{formaterDH(o.budget)}</td>
                        <td><div className="cellule-actions"><button className="btn btn-warning" onClick={() => navigate(`/admin/evenements?organisateur=${o.id}`)}>Voir ses événements</button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <aside className="colonne-laterale">
          <section className="widget">
            <div className="widget-titre"><h3>Répartition par statut</h3><span className="widget-valeur">Total {stats.total}</span></div>
            <Donut parStatut={stats.parStatut} total={stats.total} />
          </section>

          <section className="widget">
            <div className="widget-titre"><h3><span className="puce-rouge" style={{ display: 'inline-block', marginRight: 8 }} />Activité récente</h3></div>
            {recents.length === 0 && <p className="aide">Aucun événement pour le moment.</p>}
            <div className="fil">
              {recents.map(e => (
                <div className="fil-ligne" key={e.id}>
                  <span className="fil-icone"><Icone nom="add_circle" taille={20} /></span>
                  <div>
                    <p><strong>{e.titre}</strong></p>
                    <small>Par {e.organisateurNom || '—'} · {formaterDate(e.date)} · {e.statut}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default AdminDashboard;
