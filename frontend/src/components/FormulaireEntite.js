import SelectBas from './SelectBas';
import React, { useRef, useState } from 'react';
import Icone from './Icones';
import { urlPhoto } from './Photo';

const TAILLE_MAX = 2 * 1024 * 1024;

// Un champ liste qui propose « Autre » ouvre un champ texte pour saisir la valeur personnalisée.
const estAutre = (c) => Array.isArray(c.options) && c.options.includes('Autre');
const initialiser = (champs, valeurs) => {
  const v = { ...valeurs };
  champs.filter(estAutre).forEach(c => {
    const actuelle = v[c.name];
    if (actuelle && !c.options.includes(actuelle)) { v[`${c.name}Autre`] = actuelle; v[c.name] = 'Autre'; } // valeur déjà personnalisée (modification)
    else v[`${c.name}Autre`] = v[`${c.name}Autre`] || '';
  });
  return v;
};

// Formulaire générique : text, number, email, password, select (options), textarea, photo (téléversement)
const FormulaireEntite = ({ champs, valeursInitiales, texteBouton, onSubmit, onCancel }) => {
  const [valeurs, setValeurs] = useState(() => initialiser(champs, valeursInitiales));
  const [erreurs, setErreurs] = useState({});
  const [apercus, setApercus] = useState({});
  const [enCours, setEnCours] = useState(false);
  const refs = useRef({});

  const changer = (nom, valeur) => {
    setValeurs(prev => ({ ...prev, [nom]: valeur }));
    setErreurs(prev => ({ ...prev, [nom]: undefined, [nom.replace(/Autre$/, '')]: undefined }));
  };
  const minimum = (c) => (c.min !== undefined ? c.min : 0);

  const choisirPhoto = (nom, fichier) => {
    if (!fichier) return;
    if (!/^image\/(jpeg|png|webp)$/.test(fichier.type)) { setErreurs(p => ({ ...p, [nom]: 'Format accepté : JPG, PNG ou WEBP' })); return; }
    if (fichier.size > TAILLE_MAX) { setErreurs(p => ({ ...p, [nom]: 'Image trop lourde (2 Mo maximum)' })); return; }
    setValeurs(prev => ({ ...prev, [nom]: fichier, [`${nom}Retiree`]: false }));
    setErreurs(p => ({ ...p, [nom]: undefined }));
    try { setApercus(p => ({ ...p, [nom]: URL.createObjectURL(fichier) })); } catch (e) { /* aperçu indisponible */ }
  };
  const retirerPhoto = (nom) => {
    setValeurs(prev => ({ ...prev, [nom]: null, [`${nom}Retiree`]: true }));
    setApercus(p => ({ ...p, [nom]: null }));
  };

  const soumettre = async (e) => {
    e.preventDefault();
    const err = {};
    champs.filter(c => c.type !== 'photo').forEach(c => {
      const v = valeurs[c.name];
      const vide = v === undefined || v === null || String(v).trim() === '';
      if (c.required && vide) err[c.name] = 'Champ obligatoire';
      else if (c.type === 'number' && (isNaN(Number(v)) || Number(v) < minimum(c))) err[c.name] = 'Valeur invalide';
      else if (c.motif && !vide && !c.motif.test(String(v).trim())) err[c.name] = c.messageMotif || 'Format invalide';
      if (!err[c.name] && estAutre(c) && v === 'Autre' && !String(valeurs[`${c.name}Autre`] || '').trim()) err[c.name] = c.autreErreur || 'Précisez la valeur';
    });
    setErreurs(err);
    if (Object.keys(err).filter(k => err[k]).length > 0) return;

    const resultat = {};
    champs.forEach(c => {
      if (c.type === 'photo') {
        const fichier = valeurs[c.name] instanceof Blob ? valeurs[c.name] : null;
        resultat[c.name] = fichier;
        resultat.retirerPhoto = !fichier && !!valeurs[`${c.name}Retiree`];
      } else {
        const v = estAutre(c) && valeurs[c.name] === 'Autre' ? valeurs[`${c.name}Autre`] : valeurs[c.name];
        resultat[c.name] = c.type === 'number' ? Number(v) : String(v === undefined || v === null ? '' : v).trim();
      }
    });
    setEnCours(true);
    await onSubmit(resultat);
    setEnCours(false);
  };

  return (
    <form className="formulaire" onSubmit={soumettre} noValidate>
      {champs.map(c => {
        const id = `f-${c.name}`;
        if (c.type === 'photo') {
          const url = apercus[c.name] || (!valeurs[`${c.name}Retiree`] ? valeurs[`${c.name}Url`] : null);
          return (
            <div className="champ" key={c.name}>
              <label htmlFor={id}>{c.label}</label>
              <div className="photo-champ">
                <div className="photo-apercu">{url ? <img src={urlPhoto(url)} alt="Aperçu" /> : <Icone nom="add_photo_alternate" taille={32} />}</div>
                <div className="photo-actions">
                  <input id={id} type="file" accept="image/jpeg,image/png,image/webp" ref={el => { refs.current[c.name] = el; }} onChange={(e) => choisirPhoto(c.name, e.target.files && e.target.files[0])} />
                  <button type="button" className="btn btn-warning" onClick={() => refs.current[c.name] && refs.current[c.name].click()}>
                    <Icone nom="upload" taille={18} />{url ? 'Remplacer la photo' : 'Choisir une photo'}
                  </button>
                  {url && <button type="button" className="lien lien-danger" onClick={() => retirerPhoto(c.name)}>Retirer la photo</button>}
                  <span className="champ-aide">JPG, PNG ou WEBP · 2 Mo maximum</span>
                </div>
              </div>
              {erreurs[c.name] && <span className="erreur">{erreurs[c.name]}</span>}
            </div>
          );
        }
        return (
          <div className="champ" key={c.name}>
            <label htmlFor={id}>{c.label}</label>
            {c.options ? (
              <>
                <SelectBas id={id} value={valeurs[c.name]} onChange={(e) => changer(c.name, e.target.value)}>
                  {c.options.map(o => <option key={o} value={o}>{o}</option>)}
                </SelectBas>
                {estAutre(c) && valeurs[c.name] === 'Autre' && (
                  <input
                    id={`${id}Autre`} type="text" className="champ-autre" autoFocus
                    placeholder={c.autrePlaceholder || 'Précisez…'} aria-label={c.autreLabel || `Précisez : ${c.label}`}
                    value={valeurs[`${c.name}Autre`] || ''} onChange={(e) => changer(`${c.name}Autre`, e.target.value)}
                  />
                )}
              </>
            ) : c.type === 'textarea' ? (
              <textarea id={id} rows={c.lignes || 4} value={valeurs[c.name] || ''} placeholder={c.placeholder || ''} onChange={(e) => changer(c.name, e.target.value)} />
            ) : (
              <input
                id={id}
                type={c.type || 'text'}
                min={c.type === 'number' ? minimum(c) : undefined}
                value={valeurs[c.name]}
                placeholder={c.placeholder || ''}
                onChange={(e) => changer(c.name, e.target.value)}
              />
            )}
            {c.aide && <span className="champ-aide">{c.aide}</span>}
            {erreurs[c.name] && <span className="erreur">{erreurs[c.name]}</span>}
          </div>
        );
      })}
      <div className="form-actions">
        {onCancel && <button type="button" className="btn btn-ghost" onClick={onCancel}>Annuler</button>}
        <button type="submit" className="btn btn-primary" disabled={enCours}>{enCours ? 'Enregistrement…' : texteBouton}</button>
      </div>
    </form>
  );
};

export default FormulaireEntite;
