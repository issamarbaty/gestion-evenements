import React from 'react';
import Icone from './Icones';
import { STATUTS } from '../services/GestionEvenementsService';
import { formaterDH, formaterDate } from '../utils/format';

const CLASSES_STATUT = { 'Planifié': 'statut-planifie', 'En cours': 'statut-encours', 'Terminé': 'statut-termine', 'Annulé': 'statut-annule' };
const initiales = (t) => t.split(' ').filter(m => m.length > 1 || /[A-Za-z]/.test(m)).map(m => m[0]).slice(0, 2).join('').toUpperCase();
const reference = (e) => `EV-${e.date.slice(0, 4)}-${String(e.id).padStart(3, '0')}`;

// Tableau « Tous les événements » : filtres par statut + actions (démarrer, terminer, modifier, annuler, supprimer)
const TableEvenements = ({ gestion, evenements, filtre, onFiltre, total, onSupprimer, onChangerStatut, onModifier, onNouveau, onInvites }) => {
  const tous = gestion.getTousEvenements();
  const compte = (s) => tous.filter(e => e.statut === s).length;

  return (
    <section className="carte">
      <div className="section-header" style={{ margin: '0 0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h2 className="carte-titre">Tous les événements</h2>
          <span className="compteur">{tous.length}</span>
        </div>
        <div className="filtres" role="group" aria-label="Filtrer par statut">
          {['Tous', ...STATUTS].map(s => (
            <button key={s} className={`puce ${filtre === s ? 'puce-active' : ''}`} onClick={() => onFiltre(s)}>
              {s} ({s === 'Tous' ? tous.length : compte(s)})
            </button>
          ))}
        </div>
      </div>

      {evenements.length === 0 ? (
        <div className="aucun-evenement">
          <Icone nom="event_busy" />
          <p>Aucun événement trouvé</p>
          {tous.length === 0 && <button className="btn btn-primary" onClick={onNouveau}>+ Créer mon premier événement</button>}
        </div>
      ) : (
        <>
          <div className="tableau-conteneur" style={{ boxShadow: 'none' }}>
            <table className="tableau">
              <thead>
                <tr><th>Nom de l'événement</th><th>Statut</th><th>Date &amp; lieu</th><th>Budget</th><th>Coût réel</th><th>Écart</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
              </thead>
              <tbody>
                {evenements.map(e => {
                  const salle = gestion.getSalleParId(e.salleId);
                  const reste = e.calculerReste();
                  const actif = e.statut === 'Planifié' || e.statut === 'En cours';
                  const blocages = gestion.getBlocagesTerminaison(e);
                  return (
                    <tr key={e.id}>
                      <td>
                        <div className="cellule-evenement">
                          <span className="avatar-initiales">{initiales(e.titre)}</span>
                          <span><span className="cellule-nom">{e.titre}</span><span className="cellule-sous">Réf. {reference(e)} · {e.type}</span></span>
                        </div>
                      </td>
                      <td><span className={`badge-statut ${CLASSES_STATUT[e.statut]}`}><i className="point-statut" />{e.statut}</span>{e.statut === 'En cours' && blocages.length > 0 && <span className="cellule-sous">Pour terminer : {blocages.join(' · ')}</span>}</td>
                      <td>{formaterDate(e.date)}<span className="cellule-sous">{salle ? salle.nom : '—'}</span></td>
                      <td><strong>{formaterDH(e.budgetPrevu)}</strong></td>
                      <td>{formaterDH(e.budgetDepense)}</td>
                      <td className={reste < 0 ? 'texte-rouge' : 'ecart-ok'}>{reste < 0 ? `-${formaterDH(-reste)}` : `Reste ${formaterDH(reste)}`}</td>
                      <td>
                        <div className="cellule-actions">
                          {e.statut === 'Planifié' && <button className="btn btn-primary" onClick={() => onChangerStatut(e.id, 'En cours')}>Démarrer</button>}
                          {e.statut === 'En cours' && <button className="btn btn-primary" disabled={blocages.length > 0} title={blocages.length > 0 ? `Impossible de terminer : ${blocages.join(' · ')}` : 'Terminer l\'événement'} onClick={() => onChangerStatut(e.id, 'Terminé')}>Terminer</button>}
                          <button className="icone-btn" title="Gérer les invités" aria-label="Gérer les invités" onClick={() => onInvites(e)}><Icone nom="groups" taille={20} /></button>
                          <button className="icone-btn" title="Modifier" aria-label="Modifier" onClick={() => onModifier(e)}><Icone nom="edit" taille={20} /></button>
                          {actif && <button className="icone-btn" title="Annuler l'événement" aria-label="Annuler" onClick={() => onChangerStatut(e.id, 'Annulé')}><Icone nom="block" taille={20} /></button>}
                          <button className="icone-btn" title="Supprimer" aria-label="Supprimer" onClick={() => onSupprimer(e.id)}><Icone nom="delete" taille={20} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="pied-tableau"><span>Affichage de {evenements.length} sur {total} événement(s)</span></div>
        </>
      )}
    </section>
  );
};

export default TableEvenements;
