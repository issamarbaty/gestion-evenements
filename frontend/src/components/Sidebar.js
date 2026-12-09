import React from 'react';
import Icone from './Icones';
import Logo from './Logo';

const initiales = (nom) => nom.split(' ').map(m => m[0]).slice(0, 2).join('').toUpperCase();

// Barre latérale navy : logo, navigation de l'espace, carte d'information, profil connecté
const Sidebar = ({ liens, page, onNavigate, badge, section, carte, nom, photoUrl, roleLabel, ouvert, onDeconnexion }) => (
  <aside className={`sidebar ${ouvert ? 'ouvert' : ''}`}>
    <div>
      <button className="sidebar-logo" onClick={() => onNavigate(liens[0].id)}>
        <Logo variante="compact" theme="sombre" />
        {badge && <span className="espace-badge">{badge}</span>}
      </button>
      <div className="sidebar-section">{section}</div>
      <nav className="sidebar-nav">
        {liens.map(l => (
          <button key={l.id} className={page === l.id ? 'actif' : ''} onClick={() => onNavigate(l.id)}>
            <Icone nom={l.icone} taille={20} />
            <span>{l.label}</span>
          </button>
        ))}
      </nav>
    </div>

    <div className="sidebar-bas">
      {carte}
      <div className="sidebar-profil">
        <span className="profil-avatar">{photoUrl ? <img src={photoUrl} alt="" className="avatar-image" /> : initiales(nom)}</span>
        <span className="profil-nom"><strong>{nom}</strong><small>{roleLabel}</small></span>
      </div>
      <button className="sidebar-deconnexion" onClick={onDeconnexion}>
        <Icone nom="logout" taille={18} />
        <span>Déconnexion</span>
      </button>
    </div>
  </aside>
);

export default Sidebar;
