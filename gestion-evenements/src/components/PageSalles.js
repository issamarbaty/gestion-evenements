import React, { useState } from 'react';
import Modal from './Modal';
import FormulaireEntite from './FormulaireEntite';
import { formaterDH, formaterDate } from '../utils/format';

const CHAMPS = [
  { name: 'nom', label: 'Nom de la salle', required: true, placeholder: 'Ex : Salle Atlas' },
  { name: 'capacite', label: 'Capacité (personnes)', type: 'number', required: true, min: 1 },
  { name: 'adresse', label: 'Adresse', required: true },
  { name: 'tarif', label: 'Tarif (DH)', type: 'number', required: true },
];

const PageSalles = ({ gestion, onChange, lectureSeule = false }) => {
  const [modal, setModal] = useState(null); // null | { salle }

  const enregistrer = (d) => {
    const res = modal.salle ? gestion.modifierSalle(modal.salle.id, d) : gestion.ajouterSalle(d);
    if (res && res.ok === false) { window.alert(res.raison); return; }
    setModal(null);
    onChange();
  };

  const supprimer = (salle) => {
    if (!window.confirm(`Supprimer la salle "${salle.nom}" ?`)) return;
    const res = gestion.supprimerSalle(salle.id);
    if (!res.ok) window.alert(res.raison);
    onChange();
  };

  const salles = gestion.getSalles();

  return (
    <div className="app-container page">
      <header className="page-header">
        <h1>Salles</h1>
        <p>Les lieux disponibles et leurs réservations.</p>
        {lectureSeule && <p className="note-lecture">Consultation uniquement : la gestion est réservée à l'administration.</p>}
      </header>

      <div className="section-header">
        <h2>Toutes les salles ({salles.length})</h2>
        {!lectureSeule && (
          <button className="btn btn-primary btn-lg" onClick={() => setModal({ salle: null })}>
            Ajouter une salle
          </button>
        )}
      </div>

      <div className="grille-evenements">
        {salles.map(s => {
          const reservations = gestion.getEvenementsParSalle(s.id).filter(e => e.statut !== 'Annulé');
          return (
            <div className="carte-evenement" key={s.id}>
              <span className="eyebrow">{s.capacite} places</span>
              <h3>{s.nom}</h3>
              <p className="carte-sous-titre">{s.adresse}</p>
              <div className="carte-details">
                <div className="detail">
                  <span className="label">Tarif</span>
                  <span className="valeur prix">{formaterDH(s.tarif)}</span>
                </div>
                <div className="detail detail-colonne">
                  <span className="label">Réservations</span>
                  {reservations.length === 0 ? (
                    <span className="aide">Aucune réservation</span>
                  ) : (
                    <ul className="liste-simple">
                      {reservations.map(e => (
                        <li key={e.id}>{formaterDate(e.date)} · {e.titre}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {!lectureSeule && (
                <div className="carte-actions">
                  <button className="btn btn-warning" onClick={() => setModal({ salle: s })}>Modifier</button>
                  <button className="btn btn-danger" onClick={() => supprimer(s)}>Supprimer</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal titre={modal.salle ? 'Modifier la salle' : 'Nouvelle salle'} onClose={() => setModal(null)}>
          <FormulaireEntite
            champs={CHAMPS}
            valeursInitiales={modal.salle
              ? { nom: modal.salle.nom, capacite: modal.salle.capacite, adresse: modal.salle.adresse, tarif: modal.salle.tarif }
              : { nom: '', capacite: '', adresse: '', tarif: '' }}
            texteBouton={modal.salle ? 'Enregistrer' : 'Ajouter'}
            onSubmit={enregistrer}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default PageSalles;
