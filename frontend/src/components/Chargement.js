import React from 'react';

const Chargement = ({ texte = 'Chargement…' }) => (
  <div className="chargement" role="status">{texte}</div>
);

export default Chargement;
