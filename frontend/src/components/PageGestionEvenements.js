import React, { useState } from 'react';
import { STATUTS } from '../services/GestionEvenementsService';
import { formaterDH, formaterDate } from '../utils/format';

const CLASSES_STATUT = {
  'Planifié': 'statut-planifie',
  'En cours': 'statut-encours',
  'Terminé': 'statut-termine',
  'Annulé': 'statut-annule',
};
const ETAPES = ['Planifié', 'En cours', 'Terminé'];

// avancement : 3 segments (planifié, en cours, terminé) ; un événement annulé reste grisé
const Parcours = ({ statut }) => {
  const index = ETAPES.indexOf(statut);
  return (
    <div className="parcours" title={statut}>
      {ETAPES.map((nom, i) => (
        <span key={nom} className={`parcours-etape ${index >= i ? 'parcours-fait' : ''}`} />
      ))}
    </div>
  );
};

// Gestion des événements (administration) : vue globale, filtrable par organisateur
const PageGestionEvenements = ({
  gestion, evenements, organisateurId, onOrganisateur, onChangerStatut, onModifier, onSupprimer, onNouveau, onInvites,
}) => {
  const [nomRecherche, setNomRecherche] = useState('');
  const [filtre, setFiltre] = useState('Tous');
  const organisateurs = gestion.getOrganisateurs();

  const normaliser = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const base = evenements.filter(e => (!organisateurId || String(e.organisateurId) === String(organisateurId)) && normaliser(e.organisateurNom || organisateurs.find(o => String(o.id) === String(e.organisateurId))?.nom).includes(normaliser(nomRecherche.trim())));
  const liste = base.filter(e => filtre === 'Tous' || e.statut === filtre);
  const compte = (statut) => base.filter(e => e.statut === statut).length;
  const choisi = organisateurs.find(o => String(o.id) === String(organisateurId));

  return (
    <div className="page">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
        <h1>Gestion des événements</h1>
        <p>
          {choisi
            ? `Événements créés par ${choisi.nom}.`
            : 'Vue globale de tous les événements créés par les organisateurs.'}
        </p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={onNouveau}>+ Nouvel événement</button>
      </header>

      <div className="champ champ-evenement">
        <label htmlFor="filtre-organisateur">Organisateur</label>
        <input id="filtre-organisateur" type="search" placeholder="Rechercher un organisateur..." value={organisateurId ? (choisi?.nom || '') : nomRecherche} onChange={e => { setNomRecherche(e.target.value); if (organisateurId) onOrganisateur(''); }} />
      </div>

      <section className="statuts-grille" role="group" aria-label="Filtrer par statut">
        <button
          className={`tuile-statut ${filtre === 'Tous' ? 'tuile-statut-active' : ''}`}
          aria-pressed={filtre === 'Tous'}
          onClick={() => setFiltre('Tous')}
        >
          <span className="stat-label">Tous</span>
          <span className="stat-valeur">{base.length}</span>
        </button>
        {STATUTS.map(s => (
          <button
            key={s}
            className={`tuile-statut ${filtre === s ? 'tuile-statut-active' : ''}`}
            aria-pressed={filtre === s}
            onClick={() => setFiltre(filtre === s ? 'Tous' : s)}
          >
            <span className={`badge-statut ${CLASSES_STATUT[s]}`}><i className="point-statut" />{s}</span>
            <span className="stat-valeur">{compte(s)}</span>
          </button>
        ))}
      </section>

      <div className="section-header">
        <h2>Événements ({liste.length})</h2>
      </div>

      {liste.length === 0 ? (
        <div className="aucun-evenement"><p>Aucun événement trouvé</p></div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Événement</th>
                <th>Organisateur</th>
                <th>Date</th>
                <th>Salle</th>
                <th>Invités</th>
                <th>Budget</th>
                <th>Statut</th>
                <th>Avancement</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map(e => {
                const salle = gestion.getSalleParId(e.salleId);
                const nbInvites = gestion.getInvitesParEvenement(e.id).length;
                const reste = e.calculerReste();
                const jours = e.joursRestants();
                const actif = e.statut === 'Planifié' || e.statut === 'En cours';
                const blocages = gestion.getBlocagesTerminaison(e);
                return (
                  <tr key={e.id}>
                    <td>
                      <span className="cellule-nom">{e.titre}</span>
                      <span className="cellule-sous">{e.type}</span>
                    </td>
                    <td>{e.organisateurNom || '—'}</td>
                    <td>
                      {formaterDate(e.date)}
                      <span className="cellule-sous">
                        {jours > 0 ? `dans ${jours} j` : jours === 0 ? "aujourd'hui" : 'passé'}
                      </span>
                    </td>
                    <td>{salle ? salle.nom : '—'}</td>
                    <td>{nbInvites} / {e.nbInvites}</td>
                    <td>
                      {formaterDH(e.budgetDepense)}
                      <span className={`cellule-sous ${reste < 0 ? 'texte-rouge' : ''}`}>
                        {reste < 0 ? `Dépassement ${formaterDH(-reste)}` : `Reste ${formaterDH(reste)}`}
                      </span>
                    </td>
                    <td>
                      <span className={`badge-statut ${CLASSES_STATUT[e.statut] || ''}`}>
                        <i className="point-statut" />{e.statut}
                      </span>
                      {e.statut === 'En cours' && blocages.length > 0 && <span className="cellule-sous">Pour terminer : {blocages.join(' · ')}</span>}
                    </td>
                    <td><Parcours statut={e.statut} /></td>
                    <td>
                      <div className="cellule-actions">
                        {e.statut === 'Planifié' && (
                          <button className="btn btn-primary" onClick={() => onChangerStatut(e.id, 'En cours')}>Démarrer</button>
                        )}
                        {e.statut === 'En cours' && (
                          <button className="btn btn-primary" disabled={blocages.length > 0} title={blocages.length > 0 ? `Impossible de terminer : ${blocages.join(' · ')}` : 'Terminer l\'événement'} onClick={() => onChangerStatut(e.id, 'Terminé')}>Terminer</button>
                        )}
                        <button className="btn btn-warning" onClick={() => onInvites(e)}>Invités</button>
                        <button className="btn btn-warning" onClick={() => onModifier(e)}>Modifier</button>
                        {actif && (
                          <button className="btn btn-warning" onClick={() => onChangerStatut(e.id, 'Annulé')}>Annuler</button>
                        )}
                        <button className="btn btn-danger" onClick={() => onSupprimer(e.id)}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PageGestionEvenements;
