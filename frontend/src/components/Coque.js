import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

// Structure commune à tous les espaces connectés : sidebar navy + barre du haut + contenu.
// Responsive : sur tablette / mobile la sidebar devient un tiroir ouvert par le bouton menu.
const Coque = ({ liens, page, onNavigate, badge, section, carte, nom, photoUrl, roleLabel, iconeRole, onDeconnexion, recherche, onRecherche, onAlertes, nbAlertes, alertes, children }) => {
  const [ouvert, setOuvert] = useState(false);
  const aller = (id) => { setOuvert(false); onNavigate(id); };

  return (
    <div className="coque">
      <Sidebar liens={liens} page={page} onNavigate={aller} badge={badge} section={section} carte={carte} nom={nom} photoUrl={photoUrl} roleLabel={roleLabel} ouvert={ouvert} onDeconnexion={onDeconnexion} />
      <div className={`voile ${ouvert ? 'ouvert' : ''}`} onClick={() => setOuvert(false)} />
      <div className="zone">
        <Topbar
          nom={nom} photoUrl={photoUrl} roleLabel={roleLabel} iconeRole={iconeRole}
          onMenu={() => setOuvert(true)} recherche={recherche} onRecherche={onRecherche}
          onAlertes={onAlertes} nbAlertes={nbAlertes} alertes={alertes}
        />
        <main className="contenu">{children}</main>
      </div>
    </div>
  );
};

export default Coque;
