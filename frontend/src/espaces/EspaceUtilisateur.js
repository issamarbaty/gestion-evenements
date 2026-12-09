import PageInvites from '../components/PageInvites';
import { exporterEvenements } from '../utils/exportEvenements';
import PageAssistance from '../components/PageAssistance';
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUtilisateur } from '../services/api';
import useDonnees from '../hooks/useDonnees';
import Coque from '../components/Coque';
import Chargement from '../components/Chargement';
import Logo from '../components/Logo';
import Statistiques from '../components/Statistiques';
import EvenementsAVenir from '../components/EvenementsAVenir';
import TableEvenements from '../components/TableEvenements';
import { calculerAlertes, Donut } from '../components/WidgetsLateraux';
import FormulaireEvenement from '../components/FormulaireEvenement';
import Modal from '../components/Modal';
import ModalInvites from '../components/ModalInvites';
import Icone from '../components/Icones';
import PageSalles from '../components/PageSalles';
import PagePrestataires from '../components/PagePrestataires';
import PageProfilOrganisateur from '../components/PageProfilOrganisateur';
import PageProfil from '../components/PageProfil';
import PagePrestations from '../components/PagePrestations';
import { formaterDate } from '../utils/format';

const LIENS = {
  organisateur: [
    { id: 'evenements', label: 'Événements', icone: 'grille' },
    { id: 'salles', label: 'Salles', icone: 'salle' },
    { id: 'prestataires', label: 'Prestataires', icone: 'equipe' },
    { id: 'invites', label: 'Invités', icone: 'groups' },
    { id: 'profil', label: 'Mon profil', icone: 'utilisateur' },
  ],
  prestataire: [
    { id: 'prestations', label: 'Mes prestations', icone: 'cadeau' },
    { id: 'profil', label: 'Mon profil', icone: 'utilisateur' },
  ],
};
const LIBELLES = { organisateur: 'Organisateur', prestataire: 'Prestataire' };

const defiler = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

// Espace connecté Organisateur / Prestataire (rôle réel fourni par le backend)
const EspaceUtilisateur = () => {
  const { utilisateur, deconnecter } = useAuth();
  const { gestion, pret, erreur, rafraichir } = useDonnees(apiUtilisateur);
  const role = utilisateur.role;
  const liens = LIENS[role] || LIENS.organisateur;
  const [page, setPage] = useState(liens[0].id);
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState('Tous');
  const [modal, setModal] = useState(null); // null | { evenement }
  const [invitesId, setInvitesId] = useState(null); // événement dont on gère les invités

  if (!pret) return <Chargement />;
  if (erreur) {
    return (
      <div className="auth-fond">
        <div className="auth-carte">
          <Logo />
          <h1>Une erreur est survenue</h1>
          <div className="message-budget">{erreur}</div>
          <button className="btn btn-primary" onClick={rafraichir}>Réessayer</button>
          <button className="btn btn-ghost" onClick={deconnecter}>Déconnexion</button>
        </div>
      </div>
    );
  }

  const enregistrerEvenement = async (donnees) => {
    const res = modal.evenement
      ? await gestion.modifierEvenement(modal.evenement.id, donnees)
      : await gestion.ajouterEvenement(donnees);
    if (!res.ok) return res; // le formulaire affiche les erreurs du serveur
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

  const evenements = gestion.rechercherEvenements(recherche)
    .filter(e => filtre === 'Tous' || e.statut === filtre)
    .sort((a, b) => a.date.localeCompare(b.date));

  const organisateur = role === 'organisateur';
  const surEvenements = organisateur && page === 'evenements';

  // carte de la sidebar : prochain événement (organisateur) ou prochaine prestation (prestataire)
  const prochain = gestion.getTousEvenements()
    .filter(e => e.statut === 'Planifié' || e.statut === 'En cours')
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const carte = (
    <div className="sidebar-carte">
      <small>{organisateur ? 'Prochain événement' : 'Prochaine prestation'}{prochain && <i className="point-live" />}</small>
      <strong>{prochain ? prochain.titre : 'Aucun pour le moment'}</strong>
      {prochain && <span>{formaterDate(prochain.date)} · {prochain.joursRestants() > 0 ? `J-${prochain.joursRestants()}` : "aujourd'hui"}</span>}
    </div>
  );

  let nbAlertes = 0;
  if (organisateur) nbAlertes = calculerAlertes(gestion).length;
  else {
    const profil = gestion.getPrestataireParId(gestion.profilPrestataireId);
    nbAlertes = profil ? gestion.getEvenementsParPrestataire(profil.id).filter(e => e.statut !== 'Annulé' && !profil.estConfirme(e)).length : 0;
  }

  return (
    <>
      <Coque
        liens={[...liens, { id: 'assistance', label: 'Assistance', icone: 'support_agent' }]} page={page} onNavigate={setPage}
        badge={organisateur ? 'ORGA' : 'Presta'} section="Gestion opérationnelle" carte={carte}
        nom={utilisateur.nom} photoUrl={organisateur ? utilisateur.photoUrl : undefined} roleLabel={LIBELLES[role]} iconeRole={organisateur ? 'corporate_fare' : 'handshake'}
        onDeconnexion={deconnecter}
        recherche={recherche} onRecherche={surEvenements ? setRecherche : null}
        alertes={organisateur ? calculerAlertes(gestion) : undefined}
        onAlertes={() => { if (!organisateur) { setPage('prestations'); defiler('demandes'); } }}
        nbAlertes={nbAlertes}
      >
        {surEvenements && (
          <div className="page">
            <div className="entete">
              <div>
                <div className="surtitre"><span className="badge">Vue opérationnelle directe</span><small>Devise locale : MAD (DH)</small></div>
                <h1 className="titre-page">Événements</h1>
                <p className="sous-titre">Gérez vos événements, suivez les budgets engagés, choisissez salles et prestataires.</p>
              </div>
              <div className="v4-actions"><button className="btn btn-ghost" onClick={() => exporterEvenements(gestion, utilisateur.nom, gestion.getTousEvenements())}>Exporter en PDF</button><button className="btn btn-primary btn-lg" onClick={() => setModal({ evenement: null })}><Icone nom="add_circle" taille={20} />Nouvel événement</button></div>
            </div>

            <Statistiques stats={gestion.getStatistiques()} />

            <div className="dashboard v4-dashboard">
              <div className="colonne-principale">
                <EvenementsAVenir gestion={gestion} />
                <TableEvenements
                  gestion={gestion} evenements={evenements} filtre={filtre} onFiltre={setFiltre}
                  total={gestion.getTousEvenements().length}
                  onSupprimer={supprimer} onChangerStatut={changerStatut}
                  onModifier={(evenement) => setModal({ evenement })} onNouveau={() => setModal({ evenement: null })}
                  onInvites={(e) => setInvitesId(e.id)}
                />
              </div>
              <section className="widget v4-repartition"><h3>Répartition statuts</h3><Donut parStatut={gestion.getStatistiques().parStatut} total={gestion.getStatistiques().total} /></section>
            </div>
          </div>
        )}

        {/* Salles et prestataires : gérés par l'administration, l'organisateur consulte seulement */}
        {page === 'salles' && <PageSalles gestion={gestion} onChange={rafraichir} lectureSeule />}
        {page === 'prestataires' && <PagePrestataires gestion={gestion} onChange={rafraichir} lectureSeule />}
        {page === 'prestations' && <PagePrestations gestion={gestion} onChange={rafraichir} />}
        {organisateur && page === 'invites' && <PageInvites gestion={gestion} onChange={rafraichir} />}
        {page === 'assistance' && <PageAssistance />}
        {page === 'profil' && (organisateur ? <PageProfilOrganisateur /> : <PageProfil gestion={gestion} onChange={rafraichir} />)}
      </Coque>

      {modal && (
        <Modal large titre={modal.evenement ? "Modifier l'événement" : 'Nouvel événement'} onClose={() => setModal(null)}>
          <FormulaireEvenement gestion={gestion} evenement={modal.evenement} onSave={enregistrerEvenement} onClose={() => setModal(null)} />
        </Modal>
      )}
      {invitesId && <ModalInvites gestion={gestion} evenementId={invitesId} onChange={rafraichir} onClose={() => setInvitesId(null)} />}
    </>
  );
};

export default EspaceUtilisateur;
