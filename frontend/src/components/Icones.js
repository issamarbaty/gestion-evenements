import React from 'react';

// Icônes Material Symbols Outlined (même jeu que les designs Stitch).
// Les anciens noms sont conservés ; tout autre nom est passé tel quel à Material Symbols.
const NOMS = {
  logo: 'auto_awesome', grille: 'grid_view', salle: 'corporate_fare', equipe: 'groups',
  courrier: 'mail', recharger: 'refresh', recherche: 'search', cadeau: 'redeem',
  calendrier: 'calendar_month', horloge: 'schedule', lieu: 'location_on', alerte: 'notifications',
  billets: 'payments', utilisateur: 'person',
};

const Icone = ({ nom, taille = 18 }) => (
  <span className="material-symbols-outlined" style={{ fontSize: taille }} aria-hidden="true">
    {NOMS[nom] || nom}
  </span>
);

export default Icone;
