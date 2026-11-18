import React from 'react';
import Icone from './Icones';

const PAGES = [
  { id: 'evenements', label: 'Événements', icone: 'grille' },
  { id: 'salles', label: 'Salles', icone: 'salle' },
  { id: 'prestataires', label: 'Prestataires', icone: 'equipe' },
  { id: 'invites', label: 'Invités', icone: 'courrier' },
];

const Sidebar = ({ page, onNavigate, onReset }) => (
  <aside className="sidebar">
    <button className="sidebar-logo" onClick={() => onNavigate('evenements')}>
      <Icone nom="logo" taille={30} />
      <span>Event Management</span>
    </button>

    <nav className="sidebar-nav">
      {PAGES.map(p => (
        <button
          key={p.id}
          className={page === p.id ? 'actif' : ''}
          onClick={() => onNavigate(p.id)}
        >
          <Icone nom={p.icone} />
          <span>{p.label}</span>
        </button>
      ))}
    </nav>

    <div className="sidebar-bas">
      <button onClick={onReset} title="Revenir aux données d'exemple">
        <Icone nom="recharger" />
        <span>Réinitialiser</span>
      </button>
    </div>
  </aside>
);

export default Sidebar;
