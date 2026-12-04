import React from 'react';
import logoPng from '../assets/logo.png';

// Logo Evently fourni (le « E » ruban rouge rubis), jamais déformé : image carrée, object-fit: contain.
// Posé sur une tuile sombre (#171216, la couleur de fond d'origine du logo) pour rester fidèle sur fond clair comme sombre.
export const LogoSymbole = ({ taille = 40 }) => (
  <span className="logo-tuile" style={{ width: taille, height: taille }}>
    <img src={logoPng} alt="Evently" width={taille} height={taille} />
  </span>
);

// variante : 'complet' (grand) | 'compact' (Navbar, sidebar) | 'icone' (symbole seul)
// theme    : 'clair' (texte sombre) | 'sombre' (texte clair, fonds sombres)
const Logo = ({ variante = 'complet', theme = 'clair' }) => {
  if (variante === 'icone') return <LogoSymbole taille={40} />;
  const compact = variante === 'compact';
  return (
    <span className={`logo logo-${theme} ${compact ? 'logo-compact' : ''}`}>
      <LogoSymbole taille={compact ? 36 : 48} />
      <span className="logo-texte">Event<b>ly</b></span>
    </span>
  );
};

export default Logo;
