import React from 'react';
import ImageStitch from './ImageStitch';
import Icone from './Icones';
import { formaterDH, formaterDate } from '../utils/format';

const PHOTOS = ['salleAtlasMariage', 'salleOceanCasa', 'salonAtlas'];
const CLASSES_STATUT = { 'Planifié': 'statut-planifie', 'En cours': 'statut-encours' };
const pct = (n, total) => (total > 0 ? Math.min(100, Math.round((n / total) * 100)) : 0);

// « Événements à venir prioritaires » : prochains événements actifs avec photo et jauges
const EvenementsAVenir = ({ gestion }) => {
  const prochains = gestion.getTousEvenements()
    .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <section>
      <div className="carte-entete"><i className="puce-rouge" /><h2 className="carte-titre">Événements à venir prioritaires</h2></div>

      {prochains.length === 0 ? (
        <div className="aucun-evenement">
          <Icone nom="event_upcoming" />
          <p>Aucun événement à venir. Créez-en un avec « Nouvel événement ».</p>
        </div>
      ) : (
        <div className="prioritaires">
          {prochains.map((e, i) => {
            const jours = e.joursRestants();
            const salle = gestion.getSalleParId(e.salleId);
            const confirmes = e.prestatairesConfirmes.length;
            return (
              <article className="ev-ligne" key={e.id}>
                <div className="ev-haut">
                  <div className="ev-photo">
                    <ImageStitch nom={PHOTOS[i % 3]} alt="" />
                    <span className="jours">{jours > 0 ? `J-${jours}` : jours === 0 ? 'J' : 'Passé'}</span>
                  </div>
                  <div className="ev-infos">
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className={`badge-statut ${CLASSES_STATUT[e.statut]}`}><i className="point-statut" />{e.statut}</span>
                      <small style={{ color: 'var(--secondaire)' }}>{jours > 0 ? `${jours} jours restants` : jours === 0 ? "aujourd'hui" : 'date passée'}</small>
                    </div>
                    <h3>{e.titre}</h3>
                    <div className="ev-meta">
                      <span><Icone nom="lieu" taille={14} />{salle ? salle.nom : 'Aucune salle'}</span>
                      <span><Icone nom="calendrier" taille={14} />{formaterDate(e.date)}</span>
                      <span><Icone nom="groups" taille={14} />{e.nbInvites} invités prévus</span>
                    </div>
                  </div>
                  <div className="ev-droite">
                    <strong>{formaterDH(e.budgetDepense)}</strong>
                    <small>Budget : {formaterDH(e.budgetPrevu)}</small>
                  </div>
                </div>
                <div className="ev-jauges jauges">
                  <div className="jauge">
                    <div className="jauge-entete"><span>Exécution budgétaire</span><strong>{pct(e.budgetDepense, e.budgetPrevu)}%</strong></div>
                    <div className="barre barre-sombre"><div className="barre-remplie" style={{ width: `${pct(e.budgetDepense, e.budgetPrevu)}%` }} /></div>
                  </div>
                  <div className="jauge">
                    <div className="jauge-entete"><span>Prestataires confirmés</span><strong>{confirmes} / {e.prestataireIds.length}</strong></div>
                    <div className="barre"><div className="barre-remplie" style={{ width: `${pct(confirmes, e.prestataireIds.length)}%` }} /></div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default EvenementsAVenir;
