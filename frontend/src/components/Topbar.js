import React, { useState, useEffect, useRef } from 'react';
import Icone from './Icones';

const initiales = (nom) => nom.split(' ').map(m => m[0]).slice(0, 2).join('').toUpperCase();

const Topbar = ({ nom, photoUrl, roleLabel, iconeRole = 'corporate_fare', onMenu, recherche, onRecherche, onAlertes, nbAlertes = 0, alertes }) => {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const fermer = e => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !ref.current?.contains(e.target))) setOuvert(false); }; document.addEventListener('pointerdown', fermer); document.addEventListener('keydown', fermer); return () => { document.removeEventListener('pointerdown', fermer); document.removeEventListener('keydown', fermer); }; }, []);
  return (
  <header className="topbar">
    <button className="topbar-menu" onClick={onMenu} aria-label="Ouvrir le menu"><Icone nom="menu" taille={24} /></button>

    {onRecherche ? (
      <label className="topbar-recherche">
        <Icone nom="recherche" taille={20} />
        <input
          type="search"
          placeholder="Rechercher un événement, un type…"
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          aria-label="Rechercher un événement"
        />
      </label>
    ) : <div style={{ flex: 1 }} />}

    <div className="topbar-droite">
      <span className="chip-role"><Icone nom={iconeRole} taille={16} />{roleLabel}</span>
      {(onAlertes || alertes) && (
        <div className="v4-notifications" ref={ref}>
        <button className="icone-btn" onClick={() => alertes ? setOuvert(v => !v) : onAlertes()} aria-expanded={alertes ? ouvert : undefined} aria-label="Voir les alertes" title="Alertes">
          <Icone nom="alerte" taille={22} />
          {nbAlertes > 0 && <span className="point" />}
        </button>
        {alertes && ouvert && <section className="v4-notification-panel" aria-label="Alertes"><h3>Alertes ({alertes.length})</h3>{alertes.length ? <ul>{alertes.map(a => <li key={a.cle}><strong>{a.titre}</strong><span>{a.texte}</span></li>)}</ul> : <p>Aucune alerte.</p>}</section>}
        </div>
      )}
      <div className="topbar-profil">
        <span className="avatar-profil">{photoUrl ? <img src={photoUrl} alt="" className="avatar-image" /> : initiales(nom)}</span>
        <span className="profil-texte"><strong>{nom}</strong><small>{roleLabel}</small></span>
      </div>
    </div>
  </header>
);
};

export default Topbar;
