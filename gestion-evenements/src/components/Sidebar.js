import React from 'react';
import Icone from './Icones';
import logo from '../assets/logo.png';

export const PAGES = {
  administrateur: [
    { id: 'salles', label: 'Salles', icone: 'salle' },
    { id: 'prestataires', label: 'Prestataires', icone: 'equipe' },
    { id: 'gestion', label: 'Gestion événements', icone: 'calendrier' },
  ],
  organisateur: [
    { id: 'evenements', label: 'Événements', icone: 'grille' },
    { id: 'salles', label: 'Salles', icone: 'salle' },
    { id: 'prestataires', label: 'Prestataires', icone: 'equipe' },
    { id: 'invites', label: 'Invités', icone: 'courrier' },
  ],
  prestataire: [
    { id: 'prestations', label: 'Mes prestations', icone: 'cadeau' },
  ],
};

const Sidebar = ({ page, role, onNavigate, onReset }) => (
  <aside className="sidebar">
    <button className="sidebar-logo" onClick={() => onNavigate(PAGES[role][0].id)}>
      <img className="logo-img" src={logo} alt="" />
      <span>Evently</span>
    </button>

    <nav className="sidebar-nav">
      {PAGES[role].map(p => (
        <button key={p.id} className={page === p.id ? 'actif' : ''} onClick={() => onNavigate(p.id)}>
          <Icone nom={p.icone} />
          <span>{p.label}</span>
        </button>
      ))}
    </nav>

    {role === 'administrateur' && (
      <div className="sidebar-bas">
        <button onClick={onReset} title="Effacer tous les événements et repartir de zéro">
          <Icone nom="recharger" />
          <span>Réinitialiser</span>
        </button>
      </div>
    )}
  </aside>
);

export default Sidebar;
