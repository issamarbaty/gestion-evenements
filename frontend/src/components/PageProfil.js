import React, { useState } from 'react';
import FormulaireEntite from './FormulaireEntite';
import { useAuth } from '../context/AuthContext';

const CHAMPS = [
  { name: 'nomComplet', label: 'Nom et prénom', required: true },
  { name: 'entreprise', label: "Nom de l'entreprise", required: true },
  { name: 'telephone', label: 'Numéro de téléphone', required: true, motif: /^0\d{9}$/, messageMotif: 'Format : 0612345678' },
  { name: 'email', label: 'Adresse e-mail', type: 'email', required: true },
  { name: 'description', label: 'Description et présentation de vos services', type: 'textarea', placeholder: 'Présentez votre activité, votre expérience, votre style…' },
  { name: 'inclus', label: 'Prestations incluses', type: 'textarea', lignes: 3, aide: 'Une prestation par ligne.' },
  { name: 'specialites', label: 'Spécialités', type: 'textarea', lignes: 2, aide: 'Une spécialité par ligne.' },
  { name: 'options', label: 'Options disponibles', type: 'textarea', lignes: 3, aide: 'Une option par ligne.' },
  { name: 'photo', label: 'Photo de profil / logo', type: 'photo' },
];

// Le prestataire modifie UNIQUEMENT son propre profil (le serveur utilise le compte connecté, jamais un identifiant du client)
const PageProfil = ({ gestion, onChange }) => {
  const { utilisateur, majUtilisateur } = useAuth();
  const profil = gestion.getPrestataireParId(gestion.profilPrestataireId);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  if (!profil || !utilisateur) {
    return <div className="page"><header className="page-header"><h1>Mon profil</h1><p>Aucun profil prestataire n'est associé à votre compte.</p></header></div>;
  }

  const enregistrer = async (d) => {
    setMessage(''); setErreur('');
    const res = await gestion.mettreAJourProfil(d);
    if (!res.ok) { setErreur(res.raison); return; }
    majUtilisateur(res.data.utilisateur);
    await onChange();
    setMessage('Votre profil a été mis à jour.');
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Mon profil</h1>
        <p>Ces informations sont visibles par les organisateurs avant qu'ils ne vous sélectionnent.</p>
      </header>
      <div className="carte profil-page">
        {message && <div className="succes" style={{ marginBottom: 16 }} role="status">{message}</div>}
        {erreur && <div className="message-budget" style={{ marginBottom: 16 }}>{erreur}</div>}
        <FormulaireEntite
          champs={CHAMPS}
          valeursInitiales={{
            nomComplet: utilisateur.nom, entreprise: profil.nom, telephone: profil.telephone, email: utilisateur.email,
            description: profil.description || '', inclus: profil.inclus || '', specialites: profil.specialites || '', options: profil.options || '',
            photo: null, photoUrl: profil.photoUrl,
          }}
          texteBouton="Enregistrer mon profil"
          onSubmit={enregistrer}
        />
      </div>
    </div>
  );
};

export default PageProfil;
