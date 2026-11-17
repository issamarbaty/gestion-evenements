import React, { useState } from 'react';

const FormulaireEntite = ({ champs, valeursInitiales, texteBouton, onSubmit, onCancel }) => {
  const [valeurs, setValeurs] = useState(valeursInitiales);
  const [erreurs, setErreurs] = useState({});

  const changer = (nom, valeur) => setValeurs(prev => ({ ...prev, [nom]: valeur }));

  const soumettre = (e) => {
    e.preventDefault();
    const err = {};
    champs.forEach(c => {
      const v = valeurs[c.name];
      const vide = v === undefined || v === null || String(v).trim() === '';
      if (c.required && vide) err[c.name] = 'Champ obligatoire';
      else if (c.type === 'number' && (isNaN(Number(v)) || Number(v) < 0)) err[c.name] = 'Valeur invalide';
    });
    setErreurs(err);
    if (Object.keys(err).length === 0) {
      const resultat = {};
      champs.forEach(c => {
        resultat[c.name] = c.type === 'number' ? Number(valeurs[c.name]) : String(valeurs[c.name]).trim();
      });
      onSubmit(resultat);
    }
  };

  return (
    <form className="formulaire" onSubmit={soumettre} noValidate>
      {champs.map(c => (
        <div className="champ" key={c.name}>
          <label htmlFor={`f-${c.name}`}>{c.label}</label>
          {c.options ? (
            <select id={`f-${c.name}`} value={valeurs[c.name]} onChange={(e) => changer(c.name, e.target.value)}>
              {c.options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input
              id={`f-${c.name}`}
              type={c.type || 'text'}
              min={c.type === 'number' ? '0' : undefined}
              value={valeurs[c.name]}
              placeholder={c.placeholder || ''}
              onChange={(e) => changer(c.name, e.target.value)}
            />
          )}
          {erreurs[c.name] && <span className="erreur">{erreurs[c.name]}</span>}
        </div>
      ))}
      <div className="form-actions">
        <button type="button" className="btn btn-warning" onClick={onCancel}>Annuler</button>
        <button type="submit" className="btn btn-primary">{texteBouton}</button>
      </div>
    </form>
  );
};

export default FormulaireEntite;
