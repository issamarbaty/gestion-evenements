import React from 'react';
import Photo from './Photo';
import { formaterDH } from '../utils/format';

export const lignes = (texte) => (texte || '').split(/\r?\n|,/).map(l => l.trim()).filter(Boolean);
export const initiale = (nom) => (nom || '?').trim().charAt(0).toUpperCase();

// Carte moderne : photo (ou initiale), nom, service, description, spécialités, prix
const CartePrestataire = ({ prestataire: p, onDetails, actions }) => (
  <div className="carte-evenement carte-prestataire">
    {p.photoUrl
      ? <div className="carte-photo"><Photo url={p.photoUrl} alt={p.nom} /></div>
      : <div className="carte-avatar" aria-hidden="true">{initiale(p.nom)}</div>}
    <span className="eyebrow">{p.service}</span>
    <h3>{p.nom}</h3>
    {p.compte && <p className="carte-sous-titre">Compte : {p.compte}</p>}
    {p.description
      ? <p className="carte-description">{p.description}</p>
      : <p className="carte-sous-titre">Aucune description pour le moment.</p>}
    {lignes(p.specialites).length > 0 && (
      <div className="carte-chips">{lignes(p.specialites).slice(0, 3).map(s => <span className="tag" key={s}>{s}</span>)}</div>
    )}
    <div className="carte-details">
      <div className="detail">
        <span className="label">Tarif</span>
        <span className="valeur prix">{formaterDH(p.tarif)}</span>
      </div>
    </div>
    <div className="carte-actions">
      <button className="btn btn-primary" onClick={() => onDetails(p)}>Voir les détails</button>
      {actions}
    </div>
  </div>
);

export default CartePrestataire;
