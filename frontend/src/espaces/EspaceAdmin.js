import PageAssistance from '../components/PageAssistance';
import React, { useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiAdmin } from '../services/api';
import useDonnees from '../hooks/useDonnees';
import Coque from '../components/Coque';
import Chargement from '../components/Chargement';
import Logo from '../components/Logo';
import Modal from '../components/Modal';
import ModalInvites from '../components/ModalInvites';
import FormulaireEvenement from '../components/FormulaireEvenement';
import PageSalles from '../components/PageSalles';
import PagePrestataires from '../components/PagePrestataires';
import PageGestionEvenements from '../components/PageGestionEvenements';
import AdminDashboard from './AdminDashboard';
import PageOrganisateurs from './PageOrganisateurs';

const LIENS = [
  { id: 'dashboard', label: 'Dashboard', icone: 'grille' },
  { id: 'salles', label: 'Salles', icone: 'salle' },
  { id: 'prestataires', label: 'Prestataires', icone: 'equipe' },
  { id: 'evenements', label: 'Gestion événements', icone: 'calendrier' },
  { id: 'organisateurs', label: 'Organisateurs', icone: 'utilisateur' },
  { id: 'assistance', label: 'Assistance', icone: 'support_agent' },
];

// Espace Administration indépendant : /admin/dashboard, /admin/salles, /admin/prestataires,
// /admin/evenements, /admin/organisateurs
const EspaceAdmin = () => {
  const { admin, deconnecterAdmin } = useAuth();
  const { gestion, pret, erreur, rafraichir } = useDonnees(apiAdmin);
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const [recherche, setRecherche] = useState('');
  const [modal, setModal] = useState(null); // null | { evenement }
  const [invitesId, setInvitesId] = useState(null); // événement dont on gère les invités

  const page = location.pathname.split('/')[2] || 'dashboard';
  const organisateurId = params.get('organisateur') || '';
  const seDeconnecter = async () => { await deconnecterAdmin(); navigate('/admin/login', { replace: true }); };

  if (!pret) return <Chargement />;
  if (erreur) {
    return (
      <div className="auth-fond auth-fond-admin">
        <div className="auth-carte">
          <Logo />
          <h1>Une erreur est survenue</h1>
          <div className="message-budget">{erreur}</div>
          <button className="btn btn-primary" onClick={rafraichir}>Réessayer</button>
          <button className="btn btn-ghost" onClick={seDeconnecter}>Déconnexion</button>
        </div>
      </div>
    );
  }

  const enregistrerEvenement = async (donnees) => {
    const res = modal.evenement
      ? await gestion.modifierEvenement(modal.evenement.id, donnees)
      : await gestion.ajouterEvenement(donnees);
    if (!res.ok) return res;
    setModal(null);
    await rafraichir();
    return res;
  };

  const supprimer = async (id) => {
    if (!window.confirm('Supprimer cet événement et tous ses invités ?')) return;
    const res = await gestion.supprimerEvenement(id);
    if (!res.ok) window.alert(res.raison);
    await rafraichir();
  };

  const changerStatut = async (id, statut) => {
    if (statut === 'Annulé' && !window.confirm('Annuler cet événement ? La salle sera libérée.')) return;
    const res = await gestion.changerStatut(id, statut);
    if (!res.ok) window.alert(res.raison);
    await rafraichir();
  };

  const surEvenements = page === 'evenements';
  const evenements = gestion.rechercherEvenements(recherche).sort((a, b) => a.date.localeCompare(b.date));
  const stats = gestion.getStatistiques();

  const carte = (
    <div className="sidebar-carte">
      <small>Plateforme<i className="point-live" /></small>
      <strong>{stats.total} événement(s)</strong>
      <span>{gestion.getOrganisateurs().length} organisateur(s) · {gestion.getPrestataires().length} prestataire(s)</span>
    </div>
  );

  return (
    <>
      <Coque
        liens={LIENS} page={page} onNavigate={(id) => navigate(`/admin/${id}`)}
        badge="Admin" section="Administration" carte={carte}
        nom={admin.nom} roleLabel="Administrateur" iconeRole="admin_panel_settings"
        onDeconnexion={seDeconnecter}
        recherche={recherche} onRecherche={surEvenements ? setRecherche : null}
      >
        <Routes>
          <Route path="assistance" element={<PageAssistance admin />} />
          <Route path="dashboard" element={<AdminDashboard gestion={gestion} />} />
          <Route path="salles" element={<PageSalles gestion={gestion} onChange={rafraichir} />} />
          <Route path="prestataires" element={<PagePrestataires gestion={gestion} onChange={rafraichir} />} />
          <Route
            path="evenements"
            element={
              <PageGestionEvenements
                gestion={gestion} evenements={evenements} organisateurId={organisateurId}
                onOrganisateur={(id) => setParams(id ? { organisateur: id } : {})}
                onChangerStatut={changerStatut} onModifier={(evenement) => setModal({ evenement })}
                onSupprimer={supprimer} onNouveau={() => setModal({ evenement: null })}
                onInvites={(e) => setInvitesId(e.id)}
              />
            }
          />
          <Route path="organisateurs" element={<PageOrganisateurs gestion={gestion} onChange={rafraichir} />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </Coque>

      {modal && (
        <Modal large titre={modal.evenement ? "Modifier l'événement" : 'Nouvel événement'} onClose={() => setModal(null)}>
          <FormulaireEvenement
            gestion={gestion} evenement={modal.evenement} organisateurs={gestion.getOrganisateurs()}
            onSave={enregistrerEvenement} onClose={() => setModal(null)}
          />
        </Modal>
      )}
      {invitesId && <ModalInvites gestion={gestion} evenementId={invitesId} onChange={rafraichir} onClose={() => setInvitesId(null)} />}
    </>
  );
};

export default EspaceAdmin;
