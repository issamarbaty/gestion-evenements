import React, { useState } from 'react';
import { TYPES, STATUTS } from '../services/GestionEvenementsService';
import { formaterDH, formaterDate } from '../utils/format';

const ETAPES = ['Informations', 'Salle', 'Prestataires', 'Récapitulatif'];
// champs validés à chaque étape
const CHAMPS_ETAPE = [['titre', 'type', 'date', 'nbInvites', 'budgetPrevu'], ['salleId'], ['cout'], ['cout']];

// Budget restant = budget - prix de la salle - prix des prestataires choisis
const PanneauBudget = ({ budget, coutSalle, coutPrestataires, restant }) => (
  <div className={`panneau-budget ${restant < 0 ? 'panneau-budget-alerte' : ''}`}>
    <div className="panneau-ligne"><span>Budget</span><strong>{formaterDH(budget)}</strong></div>
    <div className="panneau-ligne"><span>− Salle</span><strong>{formaterDH(coutSalle)}</strong></div>
    <div className="panneau-ligne"><span>− Prestataires</span><strong>{formaterDH(coutPrestataires)}</strong></div>
    <div className="panneau-total"><span>Budget restant</span><strong>{formaterDH(restant)}</strong></div>
  </div>
);

const FormulaireEvenement = ({ gestion, evenement, onSave, onClose }) => {
  const typeConnu = evenement ? TYPES.includes(evenement.type) : true;
  const ignoreId = evenement ? evenement.id : null;

  const [v, setV] = useState({
    titre: evenement ? evenement.titre : '',
    type: evenement ? (typeConnu ? evenement.type : 'Autre') : TYPES[0],
    typeAutre: evenement && !typeConnu ? evenement.type : '',
    date: evenement ? evenement.date : '',
    nbInvites: evenement ? evenement.nbInvites : '',
    budgetPrevu: evenement ? evenement.budgetPrevu : '',
    salleId: evenement ? evenement.salleId : '',
    statut: evenement ? evenement.statut : 'Planifié',
    prestataireIds: evenement ? [...evenement.prestataireIds] : [],
  });
  const [etape, setEtape] = useState(0);
  const [erreurs, setErreurs] = useState({});

  // type final : si "Autre", on prend le texte saisi par l'organisateur
  const donnees = () => ({ ...v, type: v.type === 'Autre' ? v.typeAutre.trim() : v.type });

  const maj = (nom, valeur) => {
    setV(prev => {
      const suivant = { ...prev, [nom]: valeur };
      // la salle dépend de la date et du nombre d'invités : on la redemande
      if (nom === 'date' || nom === 'nbInvites') suivant.salleId = '';
      return suivant;
    });
    setErreurs(prev => {
      const suivant = { ...prev };
      delete suivant[nom];
      if (nom === 'typeAutre') delete suivant.type;
      if (nom === 'date' || nom === 'nbInvites') delete suivant.salleId;
      if (nom === 'budgetPrevu') { delete suivant.salleId; delete suivant.cout; }
      return suivant;
    });
  };

  const basculerPrestataire = (id) => {
    setV(prev => ({
      ...prev,
      prestataireIds: prev.prestataireIds.includes(id)
        ? prev.prestataireIds.filter(x => x !== id)
        : [...prev.prestataireIds, id],
    }));
    setErreurs(prev => { const s = { ...prev }; delete s.cout; return s; });
  };

  const validerEtape = (n) => {
    const toutes = gestion.validerEvenement(donnees(), ignoreId);
    const locales = {};
    CHAMPS_ETAPE[n].forEach(k => { if (toutes[k]) locales[k] = toutes[k]; });
    setErreurs(locales);
    return Object.keys(locales).length === 0;
  };

  const suivant = () => { if (validerEtape(etape)) setEtape(etape + 1); };

  const soumettre = () => {
    const toutes = gestion.validerEvenement(donnees(), ignoreId);
    const premiere = CHAMPS_ETAPE.findIndex(cles => cles.some(k => toutes[k]));
    if (premiere !== -1) { setErreurs(toutes); setEtape(premiere); return; }
    onSave(donnees());
  };

  // ----- budget en direct -----
  const budget = Number(v.budgetPrevu) || 0;
  const salleChoisie = gestion.getSalleParId(Number(v.salleId));
  const tousPrestataires = gestion.getPrestataires();
  const prestatairesChoisis = v.prestataireIds.map(id => gestion.getPrestataireParId(id)).filter(Boolean);
  const coutSalle = salleChoisie ? salleChoisie.tarif : 0;
  const coutPrestataires = prestatairesChoisis.reduce((t, p) => t + p.tarif, 0);
  const total = coutSalle + coutPrestataires;
  const restant = budget - total;

  // étape 2 : salles libres, assez grandes, et dans le budget
  const sallesOk = etape === 1 ? gestion.getSallesDisponibles(Number(v.nbInvites), v.date, ignoreId) : [];
  const sallesAbordables = sallesOk.filter(s => s.tarif <= budget);

  // étape 3 : prestataires encore finançables
  const nonChoisis = tousPrestataires.filter(p => !v.prestataireIds.includes(p.id));
  const aucunAbordable = nonChoisis.length > 0 && nonChoisis.every(p => p.tarif > restant);
  let messageBudget = '';
  if (restant < 0) messageBudget = `Budget dépassé de ${formaterDH(-restant)} : retirez un prestataire.`;
  else if (restant === 0) messageBudget = 'Budget épuisé : vous avez utilisé tout votre budget.';
  else if (aucunAbordable) messageBudget = `Budget restant insuffisant (${formaterDH(restant)}) pour ajouter un autre prestataire.`;

  return (
    <form
      className="formulaire"
      noValidate
      onSubmit={(e) => { e.preventDefault(); if (etape < ETAPES.length - 1) suivant(); else soumettre(); }}
    >
      <ol className="etapes">
        {ETAPES.map((nom, i) => (
          <li key={nom} className={i === etape ? 'etape-active' : i < etape ? 'etape-faite' : ''}>
            <span className="etape-num">{i + 1}</span>
            <span className="etape-nom">{nom}</span>
          </li>
        ))}
      </ol>

      {etape === 0 && (
        <>
          <div className="champ">
            <label htmlFor="titre">Titre</label>
            <input id="titre" type="text" value={v.titre} onChange={(e) => maj('titre', e.target.value)} placeholder="Ex : Mariage Sara & Omar" />
            {erreurs.titre && <span className="erreur">{erreurs.titre}</span>}
          </div>

          <div className="form-ligne">
            <div className="champ">
              <label htmlFor="type">Type d'événement</label>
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

          {v.type === 'Autre' && (
            <div className="champ">
              <label htmlFor="typeAutre">Précisez le type</label>
              <input id="typeAutre" type="text" value={v.typeAutre} onChange={(e) => maj('typeAutre', e.target.value)} placeholder="Ex : Remise de diplômes" />
              {erreurs.type && <span className="erreur">{erreurs.type}</span>}
            </div>
          )}

          <div className="form-ligne">
            <div className="champ">
              <label htmlFor="nbInvites">Nombre d'invités</label>
              <input id="nbInvites" type="number" min="1" value={v.nbInvites} onChange={(e) => maj('nbInvites', e.target.value)} />
              {erreurs.nbInvites && <span className="erreur">{erreurs.nbInvites}</span>}
            </div>
            <div className="champ">
              <label htmlFor="budgetPrevu">Budget (DH)</label>
              <input id="budgetPrevu" type="number" min="1" value={v.budgetPrevu} onChange={(e) => maj('budgetPrevu', e.target.value)} placeholder="Ex : 50000" />
              {erreurs.budgetPrevu && <span className="erreur">{erreurs.budgetPrevu}</span>}
            </div>
          </div>
        </>
      )}

      {etape === 1 && (
        <>
          <PanneauBudget budget={budget} coutSalle={coutSalle} coutPrestataires={coutPrestataires} restant={restant} />
          <div className="champ">
            <label>Salle pour {v.nbInvites} invités le {formaterDate(v.date)}</label>
            {sallesOk.length === 0 ? (
              <div className="message-vide">
                <strong>Aucune salle disponible ne peut accueillir le nombre d'invités indiqué.</strong>
                <span>Modifiez le nombre d'invités ou la date pour voir d'autres salles.</span>
              </div>
            ) : (
              <>
                {sallesAbordables.length === 0 && (
                  <div className="message-budget">
                    Budget insuffisant : aucune salle disponible n'est dans votre budget de {formaterDH(budget)}.
                  </div>
                )}
                <div className="choix-salles">
                  {sallesOk.map(s => {
                    const horsBudget = s.tarif > budget;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        disabled={horsBudget}
                        className={`choix-salle ${Number(v.salleId) === s.id ? 'choix-salle-actif' : ''}`}
                        onClick={() => maj('salleId', s.id)}
                        aria-pressed={Number(v.salleId) === s.id}
                      >
                        <strong>{s.nom}</strong>
                        <span>{s.capacite} places · {s.adresse}</span>
                        <span className="choix-prix">{formaterDH(s.tarif)}{horsBudget ? ' · hors budget' : ''}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {erreurs.salleId && <span className="erreur">{erreurs.salleId}</span>}
          </div>
        </>
      )}

      {etape === 2 && (
        <>
          <PanneauBudget budget={budget} coutSalle={coutSalle} coutPrestataires={coutPrestataires} restant={restant} />
          <div className="champ">
            <label>Prestataires (optionnel)</label>
            <div className="chips">
              {tousPrestataires.length === 0 && <span className="aide">Aucun prestataire disponible.</span>}
              {tousPrestataires.map(p => {
                const choisi = v.prestataireIds.includes(p.id);
                const horsBudget = !choisi && p.tarif > restant;
                return (
                  <button
                    type="button"
                    key={p.id}
                    disabled={horsBudget}
                    className={`chip ${choisi ? 'chip-actif' : ''}`}
                    onClick={() => basculerPrestataire(p.id)}
                  >
                    {p.nom} · {p.service} · {formaterDH(p.tarif)}{horsBudget ? ' · hors budget' : ''}
                  </button>
                );
              })}
            </div>
            {messageBudget && <div className="message-budget">{messageBudget}</div>}
            {erreurs.cout && <span className="erreur">{erreurs.cout}</span>}
          </div>
        </>
      )}

      {etape === 3 && (
        <>
          <div className="recap">
            <div className="recap-ligne"><span>Événement</span><strong>{v.titre.trim()}</strong></div>
            <div className="recap-ligne"><span>Type · Date</span><strong>{donnees().type} · {formaterDate(v.date)}</strong></div>
            <div className="recap-ligne"><span>Invités</span><strong>{v.nbInvites}</strong></div>
            <div className="recap-ligne"><span>Salle · {salleChoisie ? salleChoisie.nom : '—'}</span><strong>{formaterDH(coutSalle)}</strong></div>
            {prestatairesChoisis.map(p => (
              <div className="recap-ligne" key={p.id}><span>{p.nom} · {p.service}</span><strong>{formaterDH(p.tarif)}</strong></div>
            ))}
            {prestatairesChoisis.length === 0 && <div className="recap-ligne"><span>Prestataires</span><strong>Aucun</strong></div>}
            <div className="recap-total"><span>Prix total</span><strong>{formaterDH(total)}</strong></div>
            <div className="recap-ligne"><span>Budget</span><strong>{formaterDH(budget)}</strong></div>
            <div className="recap-ligne"><span>Reste du budget</span><strong className={restant < 0 ? 'texte-rouge' : ''}>{formaterDH(restant)}</strong></div>
          </div>
          {erreurs.cout && <div className="message-budget">{erreurs.cout}</div>}

          {evenement && (
            <div className="champ">
              <label htmlFor="statut">Statut</label>
              <select id="statut" value={v.statut} onChange={(e) => maj('statut', e.target.value)}>
                {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              {erreurs.salleId && <span className="erreur">{erreurs.salleId}</span>}
            </div>
          )}
        </>
      )}

      <div className="form-actions">
        {etape === 0
          ? <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          : <button type="button" className="btn btn-ghost" onClick={() => setEtape(etape - 1)}>Précédent</button>}
        {etape < ETAPES.length - 1
          ? <button type="submit" className="btn btn-primary" disabled={etape === 1 && sallesAbordables.length === 0}>Suivant</button>
          : <button type="submit" className="btn btn-primary">{evenement ? 'Enregistrer' : "Créer l'événement"}</button>}
      </div>
    </form>
  );
};

export default FormulaireEvenement;
