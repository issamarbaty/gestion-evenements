import React, { useState } from 'react';
import { TYPES, STATUTS } from '../services/GestionEvenementsService';
import { formaterDH } from '../utils/format';

const FormulaireEvenement = ({ gestion, evenement, onSave, onClose }) => {
  const [v, setV] = useState({
    titre: evenement ? evenement.titre : '',
    type: evenement ? evenement.type : TYPES[0],
    date: evenement ? evenement.date : '',
    nbInvites: evenement ? evenement.nbInvites : '',
    budgetPrevu: evenement ? evenement.budgetPrevu : '',
    salleId: evenement ? evenement.salleId : '',
    statut: evenement ? evenement.statut : 'Planifié',
    prestataireIds: evenement ? [...(evenement.prestataireIds || [])] : [],
  });
  const [erreurs, setErreurs] = useState({});

  const salles = gestion.getSalles();
  const prestataires = gestion.getPrestataires();

  const maj = (nom, valeur) => {
    setV(prev => ({ ...prev, [nom]: valeur }));
    setErreurs(prev => {
      const suivant = { ...prev };
      delete suivant[nom];
      if (nom === 'date' || nom === 'nbInvites') delete suivant.salleId;
      return suivant;
    });
  };
  const basculerPrestataire = (id) => {
    maj('prestataireIds',
      v.prestataireIds.includes(id)
        ? v.prestataireIds.filter(x => x !== id)
        : [...v.prestataireIds, id]);
  };

  const salleChoisie = gestion.getSalleParId(Number(v.salleId));
  const coutEstime =
    (salleChoisie ? salleChoisie.tarif : 0) +
    v.prestataireIds
      .map(id => gestion.getPrestataireParId(id))
      .filter(Boolean)
      .reduce((t, p) => t + p.tarif, 0);
  const depasse = v.budgetPrevu !== '' && coutEstime > Number(v.budgetPrevu);

  const soumettre = (e) => {
    e.preventDefault();
    const err = gestion.validerEvenement(v, evenement ? evenement.id : null);
    setErreurs(err);
    if (Object.keys(err).length === 0) onSave(v);
  };

  return (
    <form className="formulaire" onSubmit={soumettre} noValidate>
      <div className="champ">
        <label htmlFor="titre">Titre</label>
        <input id="titre" type="text" value={v.titre} onChange={(e) => maj('titre', e.target.value)} placeholder="Ex : Mariage Sara & Omar" />
        {erreurs.titre && <span className="erreur">{erreurs.titre}</span>}
      </div>

      <div className="form-ligne">
        <div className="champ">
          <label htmlFor="type">Type</label>
          <select id="type" value={v.type} onChange={(e) => maj('type', e.target.value)}>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="champ">
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={v.date} onChange={(e) => maj('date', e.target.value)} />
          {erreurs.date && <span className="erreur">{erreurs.date}</span>}
        </div>
      </div>

      <div className="form-ligne">
        <div className="champ">
          <label htmlFor="nbInvites">Nombre d'invités</label>
          <input id="nbInvites" type="number" min="1" value={v.nbInvites} onChange={(e) => maj('nbInvites', e.target.value)} />
          {erreurs.nbInvites && <span className="erreur">{erreurs.nbInvites}</span>}
        </div>
        <div className="champ">
          <label htmlFor="budgetPrevu">Budget prévu (DH)</label>
          <input id="budgetPrevu" type="number" min="0" value={v.budgetPrevu} onChange={(e) => maj('budgetPrevu', e.target.value)} />
          {erreurs.budgetPrevu && <span className="erreur">{erreurs.budgetPrevu}</span>}
        </div>
      </div>

      <div className="champ">
        <label htmlFor="salleId">Salle</label>
        <select id="salleId" value={v.salleId} onChange={(e) => maj('salleId', e.target.value)}>
          <option value="">Choisir une salle...</option>
          {salles.map(s => (
            <option key={s.id} value={s.id}>
              {s.nom} · {s.capacite} places · {formaterDH(s.tarif)}
            </option>
          ))}
        </select>
        {erreurs.salleId && <span className="erreur">{erreurs.salleId}</span>}
      </div>

      <div className="champ">
        <label>Prestataires</label>
        <div className="chips">
          {prestataires.length === 0 && <span className="aide">Aucun prestataire disponible.</span>}
          {prestataires.map(p => (
            <button
              type="button"
              key={p.id}
              className={`chip ${v.prestataireIds.includes(p.id) ? 'chip-actif' : ''}`}
              onClick={() => basculerPrestataire(p.id)}
            >
              {p.nom} · {formaterDH(p.tarif)}
            </button>
          ))}
        </div>
      </div>

      {evenement && (
        <div className="champ">
          <label htmlFor="statut">Statut</label>
          <select id="statut" value={v.statut} onChange={(e) => maj('statut', e.target.value)}>
            {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      )}

      <div className={`cout-estime ${depasse ? 'cout-depasse' : ''}`}>
        Coût estimé (salle + prestataires) : <strong>{formaterDH(coutEstime)}</strong>
        {depasse && ' · dépasse le budget prévu'}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-warning" onClick={onClose}>Annuler</button>
        <button type="submit" className="btn btn-primary">
          {evenement ? 'Enregistrer' : "Créer l'événement"}
        </button>
      </div>
    </form>
  );
};

export default FormulaireEvenement;
