import { exporterEvenements } from '../utils/exportEvenements';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import FormulaireEntite from '../components/FormulaireEntite';

const MOTIF_TEL = /^0\d{9}$/;
const CHAMPS_CREATION = [
  { name: 'nom', label: 'Nom complet', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'telephone', label: 'Téléphone (optionnel)', motif: MOTIF_TEL, messageMotif: 'Format : 0612345678' },
  { name: 'motDePasse', label: 'Mot de passe (8 caractères min.)', type: 'password', required: true, motif: /^.{8,}$/, messageMotif: '8 caractères minimum' },
];
const CHAMPS_EDITION = CHAMPS_CREATION.map(c =>
  c.name === 'motDePasse'
    ? { ...c, label: 'Nouveau mot de passe (laisser vide pour ne pas changer)', required: false }
    : c
);

// Comptes organisateurs : consultation + gestion (administration uniquement)
const PageOrganisateurs = ({ gestion, onChange }) => {
  const navigate = useNavigate();
  const [modal, setModal] = useState(null); // null | { organisateur }
  const organisateurs = gestion.getOrganisateurs();

  const enregistrer = async (d) => {
    const corps = { ...d, telephone: d.telephone || undefined, motDePasse: d.motDePasse || undefined };
    const res = modal.organisateur
      ? await gestion.modifierOrganisateur(modal.organisateur.id, corps)
      : await gestion.ajouterOrganisateur(corps);
    if (!res.ok) { window.alert(res.raison); return; }
    setModal(null);
    await onChange();
  };

  const supprimer = async (o) => {
    const msg = `Supprimer le compte de "${o.nom}" ? Ses ${o.nbEvenements} événement(s) et leurs invités seront aussi supprimés.`;
    if (!window.confirm(msg)) return;
    const res = await gestion.supprimerOrganisateur(o.id);
    if (!res.ok) window.alert(res.raison);
    await onChange();
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Organisateurs</h1>
        <p>Tous les organisateurs inscrits et leurs événements.</p>
      </header>

      <div className="section-header">
        <h2>Organisateurs ({organisateurs.length})</h2>
        <button className="btn btn-primary btn-lg" onClick={() => setModal({ organisateur: null })}>
          Ajouter un organisateur
        </button>
      </div>

      {organisateurs.length === 0 ? (
        <div className="aucun-evenement"><p>Aucun organisateur inscrit</p></div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Événements</th><th></th></tr>
            </thead>
            <tbody>
              {organisateurs.map(o => (
                <tr key={o.id}>
                  <td className="cellule-nom">{o.nom}</td>
                  <td>{o.email}</td>
                  <td>{o.telephone || '—'}</td>
                  <td>{o.nbEvenements}</td>
                  <td>
                    <div className="cellule-actions">
                      <button className="btn btn-primary" onClick={() => navigate(`/admin/evenements?organisateur=${o.id}`)}>Ses événements</button>
                      <button className="btn btn-ghost" onClick={() => exporterEvenements(gestion, o.nom, gestion.getTousEvenements().filter(e => String(e.organisateurId) === String(o.id)))}>Export PDF</button>
                      <button className="btn btn-warning" onClick={() => setModal({ organisateur: o })}>Modifier</button>
                      <button className="btn btn-danger" onClick={() => supprimer(o)}>Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal titre={modal.organisateur ? "Modifier l'organisateur" : 'Nouvel organisateur'} onClose={() => setModal(null)}>
          <FormulaireEntite
            champs={modal.organisateur ? CHAMPS_EDITION : CHAMPS_CREATION}
            valeursInitiales={modal.organisateur
              ? { nom: modal.organisateur.nom, email: modal.organisateur.email, telephone: modal.organisateur.telephone || '', motDePasse: '' }
              : { nom: '', email: '', telephone: '', motDePasse: '' }}
            texteBouton={modal.organisateur ? 'Enregistrer' : 'Ajouter'}
            onSubmit={enregistrer}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default PageOrganisateurs;
