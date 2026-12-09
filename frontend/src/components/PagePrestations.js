import React, { useState } from 'react';
import Photo from './Photo';
import ImageStitch from './ImageStitch';
import Icone from './Icones';
import { Tuile } from './Statistiques';
import { dateISO, formaterDate, formaterDH } from '../utils/format';

const PHOTOS = ['mariageBtissam', 'africaFintech', 'salleOceanCasa'];
const JOURS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];

// Semaine en cours (lundi -> dimanche) avec les jours où le prestataire est engagé
const semaineCourante = () => {
  const auj = new Date();
  const decalageLundi = (auj.getDay() + 6) % 7;
  return JOURS.map((nom, i) => {
    const iso = dateISO(i - decalageLundi);
    return { nom, iso, numero: Number(iso.slice(8, 10)), aujourdhui: i === decalageLundi };
  });
};

// Espace « Prestataire » : cas d'utilisation « Confirmer sa prestation »
const PagePrestations = ({ gestion, onChange }) => {
  const [filtre, setFiltre] = useState('Toutes');
  const prestataire = gestion.getPrestataireParId(gestion.profilPrestataireId);

  if (!prestataire) {
    return (
      <div className="page">
        <header className="page-header"><h1>Mes prestations</h1><p>Aucun profil prestataire n'est associé à votre compte.</p></header>
      </div>
    );
  }

  const actifs = gestion.getEvenementsParPrestataire(prestataire.id)
    .filter(e => e.statut !== 'Annulé')
    .sort((a, b) => a.date.localeCompare(b.date));
  const confirmes = actifs.filter(e => prestataire.estConfirme(e));
  const attente = actifs.filter(e => !prestataire.estConfirme(e));
  const taux = actifs.length > 0 ? Math.round((confirmes.length / actifs.length) * 100) : 0;
  const liste = filtre === 'À confirmer' ? attente : actifs;
  const semaine = semaineCourante();

  const confirmer = async (evenementId) => {
    const res = await gestion.confirmerPrestation(evenementId);
    if (!res.ok) window.alert(res.raison);
    await onChange();
  };

  return (
    <div className="page">
      <div className="bandeau">
        <div className="entreprise">
          <div className="entreprise-logo">{prestataire.photoUrl ? <Photo url={prestataire.photoUrl} alt={prestataire.nom} /> : <span className="entreprise-initiale">{prestataire.nom?.charAt(0).toUpperCase()}</span>}</div>
          <div>
            <h2>{prestataire.nom}</h2>
            <div className="entreprise-badges">
              <span className="tag">{prestataire.service}</span>
              <span className="tag">ID : PRS-{String(prestataire.id).padStart(4, '0')}</span>
              <span className="badge-neutre"><Icone nom="call" taille={13} />{prestataire.telephone}</span>
            </div>
          </div>
        </div>
        <div className="demande-budget"><small>Votre tarif</small><strong>{formaterDH(prestataire.tarif)}</strong></div>
      </div>

      <section className="stats-grille">
        <Tuile label="CA engagé" icone="payments" accent valeur={formaterDH(actifs.length * prestataire.tarif)} sous={`${actifs.length} prestation(s) à venir ou en cours`} />
        <Tuile label="Demandes en attente" icone="mark_email_unread" valeur={String(attente.length).padStart(2, '0')} sous={attente.length > 0 ? 'À confirmer rapidement' : 'Rien en attente'} />
        <Tuile label="Événements confirmés" icone="event_available" valeur={String(confirmes.length).padStart(2, '0')} pct={taux} sous={`${taux}% de vos prestations`} />
        <Tuile label="Taux de confirmation" icone="verified" valeur={`${taux}%`} sous="Prestations confirmées / engagées" />
      </section>

      <div className="dashboard">
        <div className="colonne-principale" id="demandes">
          <div className="section-header" style={{ margin: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <h2 className="carte-titre">Demandes &amp; collaborations</h2>
              <span className="compteur">{attente.length}</span>
            </div>
            <div className="filtres" role="group" aria-label="Filtrer">
              {['Toutes', 'À confirmer'].map(f => (
                <button key={f} className={`puce ${filtre === f ? 'puce-active' : ''}`} onClick={() => setFiltre(f)}>{f}</button>
              ))}
            </div>
          </div>

          {liste.length === 0 ? (
            <div className="aucun-evenement">
              <Icone nom="inbox" />
              <p>{filtre === 'À confirmer' ? 'Aucune prestation à confirmer.' : "Vous n'êtes engagé sur aucun événement pour le moment."}</p>
            </div>
          ) : (
            <div className="demandes">
              {liste.map((e, i) => {
                const salle = gestion.getSalleParId(e.salleId);
                const confirme = prestataire.estConfirme(e);
                const jours = e.joursRestants();
                return (
                  <article className="demande" key={e.id}>
                    <div className="demande-haut">
                      <div className="ev-photo"><ImageStitch nom={PHOTOS[i % 3]} alt="" /></div>
                      <div className="ev-infos">
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="tag">{e.type}</span>
                          <small style={{ color: 'var(--secondaire)' }}>{jours > 0 ? `dans ${jours} jours` : jours === 0 ? "aujourd'hui" : 'passé'}</small>
                        </div>
                        <h3 style={{ fontSize: 18, lineHeight: '24px', fontWeight: 600 }}>{e.titre}</h3>
                        <small style={{ color: 'var(--secondaire)' }}>Organisé par {e.organisateurNom || '—'}</small>
                      </div>
                      <div className="demande-budget"><small>Votre tarif</small><strong>{formaterDH(prestataire.tarif)}</strong></div>
                    </div>
                    <div className="demande-details">
                      <div><small>Date</small>{formaterDate(e.date)}</div>
                      <div><small>Lieu</small>{salle ? salle.nom : '—'}</div>
                      <div><small>Invités</small>{e.nbInvites}</div>
                      <div><small>Statut</small>{e.statut}</div>
                    </div>
                    <div className="demande-actions">
                      <span className="aide">{salle ? salle.adresse : ''}</span>
                      {confirme
                        ? <span className="badge-statut statut-sombre"><Icone nom="check_circle" taille={14} />Prestation confirmée</span>
                        : <button className="btn btn-primary" onClick={() => confirmer(e.id)}><Icone nom="check_circle" taille={18} />Confirmer ma prestation</button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className="colonne-laterale">
          <section className="widget">
            <div className="widget-titre"><h3>Planning &amp; disponibilités</h3><span className="widget-valeur">Cette semaine</span></div>
            <div className="semaine">
              {semaine.map(j => {
                const occupe = actifs.some(e => e.date === j.iso);
                return (
                  <div key={j.iso} className={`jour ${j.aujourdhui ? 'jour-actif' : ''}`}>
                    <span>{j.nom}</span><strong>{j.numero}</strong>
                    <span className="marque">{occupe && <i />}</span>
                  </div>
                );
              })}
            </div>
            <div className="legende" style={{ marginTop: 12 }}><span><i className="pastille" style={{ background: 'var(--primary)' }} />Journée engagée</span></div>
          </section>

          <section className="widget">
            <div className="widget-titre"><h3>Prochaines prestations</h3></div>
            {actifs.length === 0 && <p className="aide">Aucune prestation planifiée.</p>}
            {actifs.slice(0, 4).map(e => (
              <div className="widget-ligne" key={e.id}>
                <span className="avatar"><Icone nom="event" taille={16} /></span>
                <div className="widget-texte"><strong>{e.titre}</strong><span>{formaterDate(e.date)}</span></div>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default PagePrestations;
