import React from 'react';

const COULEURS = ['bleu', 'lavande', 'rose'];

const EvenementsAVenir = ({ gestion }) => {
  const prochains = gestion.getTousEvenements()
    .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <section className="a-venir">
      <h2>Événements à venir</h2>
      {prochains.length === 0 && <p className="aide">Aucun événement à venir.</p>}
      <div className="a-venir-grille">
        {prochains.map((e, i) => {
          const jours = e.joursRestants();
          const nb = gestion.getInvitesParEvenement(e.id).length;
          const pct = e.nbInvites > 0 ? Math.min(100, Math.round((nb / e.nbInvites) * 100)) : 0;
          const salle = gestion.getSalleParId(e.salleId);
          return (
            <div className={`carte-avenir carte-${COULEURS[i % 3]}`} key={e.id}>
              <span className="badge-jours">
                {jours > 0 ? `${jours} j restants` : jours === 0 ? "Aujourd'hui" : 'Passé'}
              </span>
              <strong>{e.titre}</strong>
              <span className="avenir-sous">{salle ? salle.nom : 'Aucune salle'}</span>
              <div className="avenir-progres">
                <span>Invités {nb}/{e.nbInvites}</span>
                <span>{pct}%</span>
              </div>
              <div className="barre barre-claire"><div className="barre-remplie" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default EvenementsAVenir;
