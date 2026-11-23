import React from 'react';
import Icone from './Icones';

export const ROLES = {
  administrateur: { label: 'Administration', initiales: 'AD' },
  organisateur: { label: 'Organisateur', initiales: 'OR' },
  prestataire: { label: 'Prestataire', initiales: 'PR' },
};

const Topbar = ({ role, onChangerRole, recherche, onRecherche, onNouveau }) => (
  <header className="topbar">
    {onRecherche ? (
      <label className="topbar-recherche">
        <Icone nom="recherche" />
        <input
          type="search"
          placeholder="Rechercher un titre ou un type"
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          aria-label="Rechercher un événement"
        />
      </label>
    ) : <div />}

    <div className="topbar-droite">
      {onNouveau && <button className="btn btn-primary" onClick={onNouveau}>+ Nouvel événement</button>}
      <select className="role-select" value={role} onChange={(e) => onChangerRole(e.target.value)} aria-label="Acteur connecté">
        {Object.keys(ROLES).map(r => <option key={r} value={r}>{ROLES[r].label}</option>)}
      </select>
      <span className="avatar-profil" title={ROLES[role].label}>{ROLES[role].initiales}</span>
    </div>
  </header>
);

export default Topbar;
