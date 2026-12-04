import React from 'react';
import Icone from './Icones';

const initiales = (nom) => nom.split(' ').map(m => m[0]).slice(0, 2).join('').toUpperCase();

const Topbar = ({ nom, roleLabel, iconeRole = 'corporate_fare', onMenu, recherche, onRecherche, onAlertes, nbAlertes = 0 }) => (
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
      {onAlertes && (
        <button className="icone-btn" onClick={onAlertes} aria-label="Voir les alertes" title="Alertes">
          <Icone nom="alerte" taille={22} />
          {nbAlertes > 0 && <span className="point" />}
        </button>
      )}
      <div className="topbar-profil">
        <span className="avatar-profil">{initiales(nom)}</span>
        <span className="profil-texte"><strong>{nom}</strong><small>{roleLabel}</small></span>
      </div>
    </div>
  </header>
);

export default Topbar;
