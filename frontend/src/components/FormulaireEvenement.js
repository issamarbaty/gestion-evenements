import CalendrierBas from './CalendrierBas';
import SelectBas from './SelectBas';
import React, { useState } from 'react';
import { TYPES, STATUTS } from '../services/GestionEvenementsService';
import Icone from './Icones';
import Photo from './Photo';
import { formaterDH, formaterDate } from '../utils/format';

const ETAPES = ['Informations', 'Salle', 'Prestataires', 'Récapitulatif'];
const CHAMPS_ETAPE = [['organisateurId', 'titre', 'type', 'date', 'nbInvites', 'budgetPrevu'], ['salleId'], ['cout'], ['cout']];
const RACCOURCIS_BUDGET = [10000, 25000, 50000, 100000];
const PHOTOS_SALLES = ['salleAtlasMariage', 'salleOceanCasa', 'salonAtlas'];

// Prix de chaque sélection + prix total + reste : les lignes n'apparaissent qu'APRÈS une sélection (jamais de « 0 »)
const ResumeBudget = ({ budget, salle, prestataires, total, restant }) => {
  const aSelection = !!salle || prestataires.length > 0;
  return (
    <div className={`resume-budget ${restant < 0 ? 'resume-budget-alerte' : ''}`}>
      <div className="resume-ligne"><span>Budget</span><strong>{formaterDH(budget)}</strong></div>
      {salle && <div className="resume-ligne resume-sel"><span>Salle · {salle.nom}</span><strong>− {formaterDH(salle.tarif)}</strong></div>}
      {prestataires.map(p => (
        <div className="resume-ligne resume-sel" key={p.id}><span>{p.nom}</span><strong>− {formaterDH(p.tarif)}</strong></div>
      ))}
      {aSelection ? (
        <>
          <div className="resume-total"><span>Prix total</span><strong>{formaterDH(total)}</strong></div>
          <div className="resume-reste"><span>Reste du budget</span><strong>{formaterDH(restant)}</strong></div>
        </>
      ) : (
        <p className="aide">Le prix de chaque sélection s'affichera ici.</p>
      )}
    </div>
  );
};

const FormulaireEvenement = ({ gestion, evenement, organisateurs, onSave, onClose }) => {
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
    organisateurId: evenement && evenement.organisateurId ? evenement.organisateurId : '',
    prestataireIds: evenement ? [...evenement.prestataireIds] : [],
  });
  const [etape, setEtape] = useState(0);
  const [erreurs, setErreurs] = useState({});
  const [enCours, setEnCours] = useState(false);
  const [erreurGenerale, setErreurGenerale] = useState('');

  // type final : si "Autre", on prend le texte saisi par l'organisateur
  const donnees = () => ({ ...v, type: v.type === 'Autre' ? v.typeAutre.trim() : v.type });

  const maj = (nom, valeur) => {
    setV(prev => {
      const suivant = { ...prev, [nom]: valeur };
      if (nom === 'date' || nom === 'nbInvites') suivant.salleId = ''; // la salle dépend de la date et du nombre d'invités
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

  const ajouterPrestataire = (id) => {
    if (!id) return;
    setV(prev => (prev.prestataireIds.includes(id) ? prev : { ...prev, prestataireIds: [...prev.prestataireIds, id] }));
    setErreurs(prev => { const s = { ...prev }; delete s.cout; return s; });
  };
  const retirerPrestataire = (id) => setV(prev => ({ ...prev, prestataireIds: prev.prestataireIds.filter(x => x !== id) }));

  const validerEtape = (n) => {
    const toutes = gestion.validerEvenement(donnees(), ignoreId);
    if (v.date && v.date < new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Casablanca" }) && v.date !== evenement?.date) toutes.date = "Choisissez une date à venir.";
    if (organisateurs && !v.organisateurId) toutes.organisateurId = 'Choisissez un organisateur';
    const locales = {};
    CHAMPS_ETAPE[n].forEach(k => { if (toutes[k]) locales[k] = toutes[k]; });
    setErreurs(locales);
    return Object.keys(locales).length === 0;
  };
  const suivant = () => { if (validerEtape(etape)) setEtape(etape + 1); };

  // affiche les erreurs et revient à la première étape concernée
  const aller = (errs) => {
    const premiere = CHAMPS_ETAPE.findIndex(cles => cles.some(k => errs[k]));
    setErreurs(errs);
    if (premiere !== -1) setEtape(premiere);
    return premiere !== -1;
  };

  const soumettre = async () => {
    const toutes = gestion.validerEvenement(donnees(), ignoreId);
    if (v.date && v.date < new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Casablanca" }) && v.date !== evenement?.date) toutes.date = "Choisissez une date à venir.";
    if (organisateurs && !v.organisateurId) toutes.organisateurId = 'Choisissez un organisateur';
    if (aller(toutes)) return;

    setEnCours(true);
    setErreurGenerale('');
    const res = await onSave(donnees()); // le serveur revalide (capacité, disponibilité, budget, droits)
    if (res && !res.ok) {
      setEnCours(false);
      if (!aller(res.erreurs || {})) setErreurGenerale(res.raison || 'Enregistrement impossible.');
    }
  };

  // ----- budget en direct : salle + prestataires choisis -----
  const budget = Number(v.budgetPrevu) || 0;
  const salleChoisie = gestion.getSalleParId(Number(v.salleId));
  const tousPrestataires = gestion.getPrestataires();
  const prestatairesChoisis = v.prestataireIds.map(id => gestion.getPrestataireParId(id)).filter(Boolean);
  const total = (salleChoisie ? salleChoisie.tarif : 0) + prestatairesChoisis.reduce((t, p) => t + p.tarif, 0);
  const restant = budget - total;

  // étape Salle : uniquement les salles libres et assez grandes
  const sallesOk = etape === 1 ? gestion.getSallesDisponibles(Number(v.nbInvites), v.date, ignoreId) : [];
  const sallesAbordables = sallesOk.filter(s => s.tarif <= budget);

  // étape Prestataires : ceux qui ne sont pas encore choisis
  const disponibles = tousPrestataires.filter(p => !v.prestataireIds.includes(p.id));
  let messageBudget = '';
  if (prestatairesChoisis.length > 0 || salleChoisie) {
    if (restant < 0) messageBudget = `Budget dépassé de ${formaterDH(-restant)} : retirez un prestataire.`;
    else if (restant === 0) messageBudget = 'Budget épuisé : vous avez utilisé tout votre budget.';
    else if (disponibles.length > 0 && disponibles.every(p => p.tarif > restant)) {
      messageBudget = `Budget restant insuffisant (${formaterDH(restant)}) pour ajouter un autre prestataire.`;
    }
  }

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
          {organisateurs && (
            <div className="champ">
              <label htmlFor="organisateurId">Organisateur</label>
              <SelectBas id="organisateurId" value={v.organisateurId} onChange={(e) => maj('organisateurId', e.target.value)}>
                <option value="">Choisir un organisateur...</option>
                {organisateurs.map(o => <option key={o.id} value={o.id}>{o.nom} · {o.email}</option>)}
              </SelectBas>
              {erreurs.organisateurId && <span className="erreur">{erreurs.organisateurId}</span>}
            </div>
          )}

          <div className="champ">
            <label htmlFor="titre">Titre</label>
            <input id="titre" type="text" value={v.titre} onChange={(e) => maj('titre', e.target.value)} placeholder="Ex : Mariage Sara & Omar" />
            {erreurs.titre && <span className="erreur">{erreurs.titre}</span>}
          </div>

          <div className="form-ligne">
            <div className="champ">
              <label htmlFor="type">Type d'événement</label>
              <SelectBas id="type" value={v.type} onChange={(e) => maj('type', e.target.value)}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </SelectBas>
            </div>
            <div className="champ">
              <label htmlFor="date">Date</label>
              <CalendrierBas id="date" min={new Date().toLocaleDateString("sv-SE", { timeZone: "Africa/Casablanca" })} value={v.date} onChange={(e) => maj('date', e.target.value)} />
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

          <div className="champ">
            <label htmlFor="nbInvites">Nombre d'invités</label>
            <input id="nbInvites" type="number" min="1" value={v.nbInvites} onChange={(e) => maj('nbInvites', e.target.value)} />
            {erreurs.nbInvites && <span className="erreur">{erreurs.nbInvites}</span>}
          </div>

          <div className="budget-carte">
            <label htmlFor="budgetPrevu">Budget de l'événement</label>
            <div className="budget-saisie">
              <input id="budgetPrevu" type="number" min="1" inputMode="numeric" placeholder="Ex : 50000" value={v.budgetPrevu} onChange={(e) => maj('budgetPrevu', e.target.value)} />
              <span>DH</span>
            </div>
            <div className="budget-raccourcis">
              {RACCOURCIS_BUDGET.map(m => (
                <button type="button" key={m} className={`chip ${Number(v.budgetPrevu) === m ? 'chip-actif' : ''}`} onClick={() => maj('budgetPrevu', m)}>{formaterDH(m)}</button>
              ))}
            </div>
            {erreurs.budgetPrevu && <span className="erreur">{erreurs.budgetPrevu}</span>}
          </div>
        </>
      )}

      {etape === 1 && (
        <>
          <ResumeBudget budget={budget} salle={salleChoisie} prestataires={prestatairesChoisis} total={total} restant={restant} />
          <div className="champ">
            <label htmlFor="salleId">Salle pour {v.nbInvites} invités le {formaterDate(v.date)}</label>
            {sallesOk.length === 0 ? (
              <div className="message-vide">
                <strong>Aucune salle disponible ne peut accueillir le nombre d'invités indiqué.</strong>
                <span>Modifiez le nombre d'invités ou la date pour voir d'autres salles.</span>
              </div>
            ) : (
              <>
                {sallesAbordables.length === 0 && (
                  <div className="message-budget">Budget insuffisant : aucune salle disponible n'est dans votre budget de {formaterDH(budget)}.</div>
                )}
                <SelectBas id="salleId" className="selecteur" value={v.salleId} onChange={(e) => maj('salleId', e.target.value ? Number(e.target.value) : '')}>
                  <option value="">Sélectionner une salle…</option>
                  {sallesOk.map(s => (
                    <option key={s.id} value={s.id} disabled={s.tarif > budget}>
                      {s.nom} · {s.capacite} places{s.tarif > budget ? ' · hors budget' : ''}
                    </option>
                  ))}
                </SelectBas>
              </>
            )}
            {salleChoisie && (
              <div className="selection-carte">
                <div className="selection-photo"><Photo url={salleChoisie.photoUrl} fallback={PHOTOS_SALLES[salleChoisie.id % 3]} alt={salleChoisie.nom} /></div>
                <div className="selection-infos">
                  <strong>{salleChoisie.nom}</strong>
                  <span>{salleChoisie.adresse} · {salleChoisie.capacite} places</span>
                </div>
                <span className="selection-prix">{formaterDH(salleChoisie.tarif)}</span>
                <button type="button" className="retirer" aria-label="Retirer la salle" title="Retirer" onClick={() => maj('salleId', '')}><Icone nom="close" taille={20} /></button>
              </div>
            )}
            {erreurs.salleId && <span className="erreur">{erreurs.salleId}</span>}
          </div>
        </>
      )}

      {etape === 2 && (
        <>
          <ResumeBudget budget={budget} salle={salleChoisie} prestataires={prestatairesChoisis} total={total} restant={restant} />
          <div className="champ">
            <label htmlFor="prestataire">Prestataires <span className="aide">(optionnel)</span></label>
            {disponibles.length > 0 ? (
              <SelectBas id="prestataire" className="selecteur" value="" onChange={(e) => ajouterPrestataire(Number(e.target.value))}>
                <option value="">Ajouter un prestataire…</option>
                {disponibles.map(p => (
                  <option key={p.id} value={p.id} disabled={p.tarif > restant}>
                    {p.nom} · {p.service}{p.tarif > restant ? ' · hors budget' : ''}
                  </option>
                ))}
              </SelectBas>
            ) : (
              tousPrestataires.length === 0 && <span className="aide">Aucun prestataire disponible.</span>
            )}
            {prestatairesChoisis.length > 0 && (
              <div className="selection-liste">
                {prestatairesChoisis.map(p => (
                  <div className="selection-carte" key={p.id}>
                    <div className="selection-photo">{p.photoUrl ? <Photo url={p.photoUrl} alt={p.nom} /> : p.nom.charAt(0).toUpperCase()}</div>
                    <div className="selection-infos">
                      <strong>{p.nom}</strong>
                      <span>{p.service}</span>
                    </div>
                    <span className="selection-prix">{formaterDH(p.tarif)}</span>
                    <button type="button" className="retirer" aria-label={`Retirer ${p.nom}`} title="Retirer" onClick={() => retirerPrestataire(p.id)}><Icone nom="close" taille={20} /></button>
                  </div>
                ))}
              </div>
            )}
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
            <div className="recap-ligne"><span>Invités prévus</span><strong>{v.nbInvites}</strong></div>
            <div className="recap-ligne"><span>Salle · {salleChoisie ? salleChoisie.nom : '—'}</span><strong>{salleChoisie ? formaterDH(salleChoisie.tarif) : '—'}</strong></div>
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
              <SelectBas id="statut" value={v.statut} onChange={(e) => maj('statut', e.target.value)}>
                {STATUTS.map(s => {
                  // « Terminé » n'est proposé que si tous les prestataires ont confirmé et qu'un invité est présent
                  const bloque = s === 'Terminé' && evenement.statut !== 'Terminé' && gestion.getBlocagesTerminaison(evenement).length > 0;
                  return <option key={s} value={s} disabled={bloque}>{s}{bloque ? ' (conditions non remplies)' : ''}</option>;
                })}
              </SelectBas>
              {erreurs.salleId && <span className="erreur">{erreurs.salleId}</span>}
            </div>
          )}
        </>
      )}

      {erreurGenerale && <div className="message-budget">{erreurGenerale}</div>}

      <div className="form-actions">
        {etape === 0
          ? <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          : <button type="button" className="btn btn-ghost" onClick={() => setEtape(etape - 1)}>Précédent</button>}
        {etape < ETAPES.length - 1
          ? <button type="submit" className="btn btn-primary" disabled={etape === 1 && sallesOk.length > 0 && sallesAbordables.length === 0}>Suivant</button>
          : <button type="submit" className="btn btn-primary" disabled={enCours}>{enCours ? 'Enregistrement…' : evenement ? 'Enregistrer' : "Créer l'événement"}</button>}
      </div>
    </form>
  );
};

export default FormulaireEvenement;
