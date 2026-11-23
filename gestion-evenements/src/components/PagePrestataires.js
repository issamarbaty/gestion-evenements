import React, { useState } from 'react';
import Modal from './Modal';
import FormulaireEntite from './FormulaireEntite';
import { SERVICES } from '../services/GestionEvenementsService';
import { formaterDH } from '../utils/format';

const CHAMPS = [
  { name: 'nom', label: 'Nom', required: true, placeholder: 'Ex : Traiteur Al Baraka' },
  { name: 'service', label: 'Service', options: SERVICES },
  { name: 'telephone', label: 'Téléphone', required: true, motif: /^0\d{9}$/, messageMotif: 'Format : 0612345678' },
  { name: 'tarif', label: 'Tarif (DH)', type: 'number', required: true },
];

const PagePrestataires = ({ gestion, onChange, lectureSeule = false }) => {
  const [modal, setModal] = useState(null); // null | { prestataire }

  const enregistrer = (d) => {
    if (modal.prestataire) gestion.modifierPrestataire(modal.prestataire.id, d);
    else gestion.ajouterPrestataire(d);
    setModal(null);
    onChange();
  };

  const supprimer = (p) => {
    const nb = gestion.getEvenementsParPrestataire(p.id).length;
    const msg = nb > 0
      ? `"${p.nom}" est engagé sur ${nb} événement(s). Le supprimer le retirera de ces événements. Continuer ?`
      : `Supprimer "${p.nom}" ?`;
    if (window.confirm(msg)) {
      gestion.supprimerPrestataire(p.id);
      onChange();
    }
  };

  const prestataires = gestion.getPrestataires();

  return (
    <div className="app-container page">
      <header className="page-header">
        <h1>Prestataires</h1>
        <p>Traiteurs, DJ, décorateurs : toutes vos équipes au même endroit.</p>
        {lectureSeule && <p className="note-lecture">Consultation uniquement : la gestion est réservée à l'administration.</p>}
      </header>

      <div className="section-header">
        <h2>Tous les prestataires ({prestataires.length})</h2>
        {!lectureSeule && (
          <button className="btn btn-primary btn-lg" onClick={() => setModal({ prestataire: null })}>
            Ajouter un prestataire
          </button>
        )}
      </div>

      <div className="grille-evenements">
        {prestataires.map(p => {
          const evenements = gestion.getEvenementsParPrestataire(p.id);
          return (
            <div className="carte-evenement" key={p.id}>
              <span className="eyebrow">{p.service}</span>
              <h3>{p.nom}</h3>
              <p className="carte-sous-titre">{p.telephone}</p>
              <div className="carte-details">
                <div className="detail">
                  <span className="label">Tarif</span>
                  <span className="valeur prix">{formaterDH(p.tarif)}</span>
                </div>
                <div className="detail detail-colonne">
                  <span className="label">Engagé sur</span>
                  {evenements.length === 0 ? (
                    <span className="aide">Aucun événement</span>
                  ) : (
                    <ul className="liste-simple">
                      {evenements.map(e => <li key={e.id}>{e.titre} · {p.estConfirme(e) ? 'confirmé' : 'en attente'}</li>)}
                    </ul>
                  )}
                </div>
              </div>
              {!lectureSeule && (
                <div className="carte-actions">
                  <button className="btn btn-warning" onClick={() => setModal({ prestataire: p })}>Modifier</button>
                  <button className="btn btn-danger" onClick={() => supprimer(p)}>Supprimer</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal titre={modal.prestataire ? 'Modifier le prestataire' : 'Nouveau prestataire'} onClose={() => setModal(null)}>
          <FormulaireEntite
            champs={CHAMPS}
            valeursInitiales={modal.prestataire
              ? { nom: modal.prestataire.nom, service: modal.prestataire.service, telephone: modal.prestataire.telephone, tarif: modal.prestataire.tarif }
              : { nom: '', service: SERVICES[0], telephone: '', tarif: '' }}
            texteBouton={modal.prestataire ? 'Enregistrer' : 'Ajouter'}
            onSubmit={enregistrer}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default PagePrestataires;
