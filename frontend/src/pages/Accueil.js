import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiPublic } from '../services/api';
import ImageStitch from '../components/ImageStitch';
import Photo from '../components/Photo';
import Icone from '../components/Icones';
import Logo from '../components/Logo';
import { formaterDH } from '../utils/format';

const PHOTOS_SALLES = ['salleAtlasMariage', 'salleOceanCasa', 'salonAtlas'];
const PHOTOS_PRESTA = ['menuRoyal', 'buffetMarocain', 'cocktailVip'];
const FONCTIONS = [
  { icone: 'event_available', titre: 'Gestion des événements', texte: 'Créez un événement en 4 étapes et suivez son statut : planifié, en cours, terminé ou annulé.' },
  { icone: 'corporate_fare', titre: 'Salles disponibles', texte: "Seules les salles libres et assez grandes pour vos invités vous sont proposées." },
  { icone: 'payments', titre: 'Budget maîtrisé', texte: 'Le budget restant se met à jour à chaque salle et prestataire choisis, avant tout engagement.' },
  { icone: 'mail', titre: 'Invités & RSVP', texte: 'Envoyez les invitations et enregistrez les réponses de vos invités au même endroit.' },
];

// Vitrine publique : aucune donnée personnelle, aucun lien vers l'administration
const Accueil = () => {
  const { utilisateur } = useAuth();
  const [apercu, setApercu] = useState(null);

  useEffect(() => {
    let actif = true;
    apiPublic.get('/public/apercu').then(r => { if (actif) setApercu(r.data); }).catch(() => {});
    return () => { actif = false; };
  }, []);

  const stats = apercu ? apercu.statistiques : null;
  const nombre = (cle) => (stats ? stats[cle] : '—');

  return (
    <div className="pub">
      <header className="pub-nav">
        <div className="pub-nav-int">
          <Link to="/"><Logo variante="compact" /></Link>
          <nav className="pub-liens" aria-label="Sections">
            <a href="#fonctionnalites">Fonctionnalités</a>
            <a href="#salles">Salles</a>
            <a href="#prestataires">Prestataires</a>
          </nav>
          <div className="pub-boutons">
            {utilisateur ? (
              <Link className="btn btn-primary" to="/app">Mon espace</Link>
            ) : (
              <>
                <Link className="btn btn-ghost" to="/login/prestataire">Espace prestataire</Link>
                <Link className="btn btn-primary" to="/login/organisateur">Espace organisateur</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="pub-section pub-hero">
        <div>
          <span className="badge-statut statut-encours"><i className="point-statut" />Plateforme événementielle</span>
          <h1 style={{ marginTop: 16 }}>Organisez des événements <em>d'exception</em>, sans effort.</h1>
          <p>Evently réunit organisateurs, salles et prestataires : réservez, budgétez et suivez chaque détail de vos événements depuis un seul espace.</p>
          <div className="pub-cta-ligne">
            <Link className="btn btn-primary btn-lg" to="/register?role=organisateur">Créer mon compte organisateur</Link>
            <Link className="btn btn-success btn-lg" to="/register?role=prestataire">Je suis prestataire</Link>
          </div>
        </div>
        <div className="pub-collage">
          <ImageStitch nom="salleAtlasMariage" />
          <ImageStitch nom="menuRoyal" />
          <ImageStitch nom="cocktailVip" />
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 0, paddingBottom: 24 }}>
        <div className="pub-stats">
          <div className="pub-stat"><strong>{nombre('evenements')}</strong><span>Événements</span></div>
          <div className="pub-stat"><strong>{nombre('organisateurs')}</strong><span>Organisateurs</span></div>
          <div className="pub-stat"><strong>{nombre('prestataires')}</strong><span>Prestataires</span></div>
          <div className="pub-stat"><strong>{nombre('salles')}</strong><span>Salles</span></div>
        </div>
      </section>

      <section className="pub-section" id="fonctionnalites">
        <h2 className="pub-titre">Tout pour réussir vos événements</h2>
        <p className="pub-sous">Une plateforme claire, pensée pour les organisateurs et les professionnels de l'événementiel.</p>
        <div className="pub-grille3">
          {FONCTIONS.map(f => (
            <div className="pub-fonction" key={f.titre}>
              <span className="stat-icone"><Icone nom={f.icone} taille={22} /></span>
              <h3>{f.titre}</h3>
              <p>{f.texte}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pub-section" id="salles">
        <h2 className="pub-titre">Découvrez nos salles</h2>
        <p className="pub-sous">Des lieux de réception pour chaque occasion.</p>
        {apercu && apercu.salles.length === 0 && <p className="aide">Le catalogue de salles sera bientôt disponible.</p>}
        <div className="pub-grille3">
          {(apercu ? apercu.salles : []).map((s, i) => (
            <article className="pub-carte" key={s.id}>
              <div className="carte-photo"><Photo url={s.photoUrl} fallback={PHOTOS_SALLES[i % 3]} alt={s.nom} /></div>
              <div className="pub-carte-corps">
                <h3>{s.nom}</h3>
                <span>{s.adresse}</span>
                <span>Jusqu'à {s.capacite} invités</span>
                <strong>{formaterDH(s.tarif)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pub-section" id="prestataires">
        <h2 className="pub-titre">Nos prestataires</h2>
        <p className="pub-sous">Traiteurs, DJ, décorateurs, photographes : des professionnels prêts à rejoindre vos événements.</p>
        {apercu && apercu.prestataires.length === 0 && <p className="aide">Les prestataires seront bientôt présentés ici.</p>}
        <div className="pub-grille3">
          {(apercu ? apercu.prestataires : []).map((p, i) => (
            <article className="pub-carte" key={p.id}>
              <div className="carte-photo"><Photo url={p.photoUrl} fallback={PHOTOS_PRESTA[i % 3]} alt={p.nom} /></div>
              <div className="pub-carte-corps">
                <h3>{p.nom}</h3>
                <span>{p.service}</span>
                {p.description && <span>{p.description}</span>}
                <strong>À partir de {formaterDH(p.tarif)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="pub-bande">
        <div className="pub-section">
          <h2>Prêt à donner vie à votre prochain événement ?</h2>
          <p>Rejoignez Evently et centralisez salles, prestataires, budget et invités.</p>
          <div className="pub-cta-ligne">
            <Link className="btn btn-primary btn-lg" to="/register?role=organisateur">Commencer gratuitement</Link>
            <Link className="btn btn-success btn-lg" to="/login/prestataire">Espace prestataire</Link>
          </div>
        </div>
      </section>

      <footer className="pub-footer">
        <div className="pub-footer-int">
          <div><Logo variante="compact" theme="sombre" /><p style={{ marginTop: 12, maxWidth: 280 }}>La plateforme de gestion d'événements pour organisateurs et prestataires.</p></div>
          <div><strong style={{ color: '#fff' }}>Plateforme</strong><a href="#fonctionnalites">Fonctionnalités</a><a href="#salles">Salles</a><a href="#prestataires">Prestataires</a></div>
          <div><strong style={{ color: '#fff' }}>Accès</strong><Link to="/login/organisateur">Espace organisateur</Link><Link to="/login/prestataire">Espace prestataire</Link><Link to="/register">Créer un compte</Link></div>
        </div>
      </footer>
    </div>
  );
};

export default Accueil;
