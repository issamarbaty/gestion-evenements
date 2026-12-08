import React, { useState } from 'react';
import Modal from './Modal';
import FormulaireEntite from './FormulaireEntite';
import CartePrestataire, { initiale, lignes } from './CartePrestataire';
import Photo from './Photo';
import { SERVICES } from '../services/GestionEvenementsService';
import { formaterDH } from '../utils/format';

const CHAMPS = [
  { name: 'nom', label: 'Nom du prestataire / entreprise', required: true, placeholder: 'Ex : Traiteur Al Baraka' },
  { name: 'service', label: 'Service', options: SERVICES, autreLabel: 'Précisez le service', autrePlaceholder: 'Ex : Location de mobilier', autreErreur: 'Précisez le service' },
  { name: 'telephone', label: 'Téléphone', required: true, motif: /^0\d{9}$/, messageMotif: 'Format : 0612345678' },
  { name: 'tarif', label: 'Tarif (DH)', type: 'number', required: true },
  { name: 'description', label: 'Description des services', type: 'textarea', placeholder: 'Présentez précisément les services proposés…' },
  { name: 'inclus', label: 'Prestations incluses', type: 'textarea', lignes: 3, aide: 'Une prestation par ligne.' },
  { name: 'specialites', label: 'Spécialités', type: 'textarea', lignes: 2, aide: 'Une spécialité par ligne.' },
  { name: 'options', label: 'Options disponibles', type: 'textarea', lignes: 3, aide: 'Une option par ligne.' },
  { name: 'photo', label: 'Photo / logo', type: 'photo' },
];
const CHAMPS_CREATION = [
  ...CHAMPS,
  { name: 'email', label: 'Email du compte de connexion (optionnel)', type: 'email' },
  { name: 'motDePasse', label: 'Mot de passe du compte (8 caractères min.)', type: 'password', motif: /^.{8,}$/, messageMotif: '8 caractères minimum' },
];

const Liste = ({ titre, texte }) => lignes(texte).length === 0 ? null : (
  <div className="detail-bloc"><h4>{titre}</h4><ul>{lignes(texte).map(l => <li key={l}>{l}</li>)}</ul></div>
);

const PagePrestataires = ({ gestion, onChange, lectureSeule = false }) => {
  const [modal, setModal] = useState(null);    // null | { prestataire }
  const [details, setDetails] = useState(null); // null | prestataire

  const enregistrer = async (d) => {
    const res = modal.prestataire
      ? await gestion.modifierPrestataire(modal.prestataire.id, d)
      : await gestion.ajouterPrestataire(d);
    if (!res.ok) { window.alert(res.raison); return; }
    setModal(null);
    await onChange();
  };

  const supprimer = async (p) => {
    const nb = gestion.getEvenementsParPrestataire(p.id).length;
    const msg = nb > 0
      ? `"${p.nom}" est engagé sur ${nb} événement(s). Le supprimer le retirera de ces événements. Continuer ?`
      : `Supprimer "${p.nom}" ?`;
    if (!window.confirm(msg)) return;
    const res = await gestion.supprimerPrestataire(p.id);
    if (!res.ok) window.alert(res.raison);
    await onChange();
  };

  const prestataires = gestion.getPrestataires();
  const enEdition = modal && modal.prestataire;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Prestataires</h1>
        <p>Traiteurs, DJ, décorateurs : découvrez précisément ce que propose chaque prestataire.</p>
        {lectureSeule && <p className="note-lecture">Consultation uniquement : la gestion est réservée à l'administration.</p>}
      </header>

      <div className="section-header" style={{ marginTop: 0 }}>
        <h2>Tous les prestataires ({prestataires.length})</h2>
        {!lectureSeule && (
          <button className="btn btn-primary btn-lg" onClick={() => setModal({ prestataire: null })}>Ajouter un prestataire</button>
        )}
      </div>

      <div className="grille-evenements">
        {prestataires.map(p => (
          <CartePrestataire
            key={p.id}
            prestataire={p}
            onDetails={setDetails}
            actions={!lectureSeule && (
              <>
                <button className="btn btn-warning" onClick={() => setModal({ prestataire: p })}>Modifier</button>
                <button className="btn btn-danger" onClick={() => supprimer(p)}>Supprimer</button>
              </>
            )}
          />
        ))}
      </div>

      {details && (
        <Modal titre={details.nom} onClose={() => setDetails(null)}>
          <div className="detail-entete">
            <div className="selection-photo">{details.photoUrl ? <Photo url={details.photoUrl} alt={details.nom} /> : initiale(details.nom)}</div>
            <div>
              <span className="tag">{details.service}</span>
              <p className="valeur prix" style={{ marginTop: 6 }}>{formaterDH(details.tarif)}</p>
            </div>
          </div>
          {details.description && <div className="detail-bloc"><h4>Présentation</h4><p>{details.description}</p></div>}
          <Liste titre="Prestations incluses" texte={details.inclus} />
          <Liste titre="Spécialités" texte={details.specialites} />
          <Liste titre="Options disponibles" texte={details.options} />
          {!details.description && !details.inclus && !details.specialites && !details.options && (
            <p className="aide">Ce prestataire n'a pas encore détaillé ses services.</p>
          )}
          <div className="detail-bloc"><h4>Contact</h4><p>{details.telephone}{details.compte ? ` · ${details.compte}` : ''}</p></div>
        </Modal>
      )}

      {modal && (
        <Modal large titre={enEdition ? 'Modifier le prestataire' : 'Nouveau prestataire'} onClose={() => setModal(null)}>
          <FormulaireEntite
            champs={enEdition ? CHAMPS : CHAMPS_CREATION}
            valeursInitiales={enEdition
              ? {
                nom: modal.prestataire.nom, service: modal.prestataire.service, telephone: modal.prestataire.telephone,
                tarif: modal.prestataire.tarif, description: modal.prestataire.description || '', inclus: modal.prestataire.inclus || '',
                specialites: modal.prestataire.specialites || '', options: modal.prestataire.options || '',
                photo: null, photoUrl: modal.prestataire.photoUrl,
              }
              : { nom: '', service: SERVICES[0], telephone: '', tarif: '', description: '', inclus: '', specialites: '', options: '', photo: null, photoUrl: null, email: '', motDePasse: '' }}
            texteBouton={enEdition ? 'Enregistrer' : 'Ajouter'}
            onSubmit={enregistrer}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default PagePrestataires;
