import React, { useState } from 'react';
import GestionEvenementsService, { STATUTS } from './services/GestionEvenementsService';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Statistiques from './components/Statistiques';
import EvenementsAVenir from './components/EvenementsAVenir';
import ListeEvenements from './components/ListeEvenements';
import WidgetsLateraux from './components/WidgetsLateraux';
import FormulaireEvenement from './components/FormulaireEvenement';
import Modal from './components/Modal';
import PageSalles from './components/PageSalles';
import PagePrestataires from './components/PagePrestataires';
import PageInvites from './components/PageInvites';
import PageGestionEvenements from './components/PageGestionEvenements';
import PagePrestations from './components/PagePrestations';

const PAGE_PAR_DEFAUT = { administrateur: 'salles', organisateur: 'evenements', prestataire: 'prestations' };

const App = () => {
  const [gestion] = useState(() => new GestionEvenementsService());
  // le service remplace ses listes à chaque changement : getEtat() renvoie
  // de nouvelles références, donc setEtat déclenche bien le re-rendu
  const [, setEtat] = useState(() => gestion.getEtat());
  const [role, setRole] = useState('organisateur');
  const [page, setPage] = useState('evenements');
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState('Tous');
  const [modal, setModal] = useState(null); // null | { evenement }

  const rafraichir = () => setEtat(gestion.getEtat());
  const admin = role === 'administrateur';

  const changerRole = (r) => {
    setRole(r);
    setPage(PAGE_PAR_DEFAUT[r]);
    setModal(null);
  };

  const enregistrerEvenement = (donnees) => {
    if (modal.evenement) gestion.modifierEvenement(modal.evenement.id, donnees);
    else gestion.ajouterEvenement(donnees);
    setModal(null);
    rafraichir();
  };

  const supprimer = (id) => {
    if (window.confirm('Supprimer cet événement et tous ses invités ?')) {
      gestion.supprimerEvenement(id);
      rafraichir();
    }
  };

  const changerStatut = (id, statut) => {
    if (statut === 'Annulé' && !window.confirm('Annuler cet événement ? La salle sera libérée.')) return;
    gestion.changerStatut(id, statut);
    rafraichir();
  };

  const reinitialiser = () => {
    if (window.confirm("Revenir aux données d'exemple ? Vos données seront perdues.")) {
      gestion.reinitialiser();
      rafraichir();
    }
  };

  // événements trouvés par la recherche de la barre du haut, triés par date
  const recherches = gestion.rechercherEvenements(recherche).sort((a, b) => a.date.localeCompare(b.date));
  const evenements = recherches.filter(e => filtre === 'Tous' || e.statut === filtre);

  const surEvenements = role === 'organisateur' && page === 'evenements';
  const surGestion = role === 'organisateur' && page === 'gestion';

  return (
    <div className="app-fond">
      <div className="layout">
        <Sidebar page={page} role={role} onNavigate={setPage} onReset={reinitialiser} />

        <div className="zone">
          <Topbar
            role={role}
            onChangerRole={changerRole}
            recherche={recherche}
            onRecherche={surEvenements || surGestion ? setRecherche : null}
            onNouveau={surEvenements || surGestion ? () => setModal({ evenement: null }) : null}
          />

          <main className="contenu">
            {surEvenements && (
              <div className="page">
                <header className="page-header">
                  <h1>Événements</h1>
                  <p>Créez vos événements, choisissez une salle et des prestataires.</p>
                </header>

                <Statistiques stats={gestion.getStatistiques()} />
                <EvenementsAVenir gestion={gestion} />

                <div className="dashboard">
                  <div className="colonne-principale">
                    <div className="section-header">
                      <h2>Tous les événements ({evenements.length})</h2>
                      <div className="filtres" role="group" aria-label="Filtrer par statut">
                        {['Tous', ...STATUTS].map(s => (
                          <button key={s} className={`puce ${filtre === s ? 'puce-active' : ''}`} onClick={() => setFiltre(s)}>{s}</button>
                        ))}
                      </div>
                    </div>

                    <ListeEvenements
                      evenements={evenements}
                      gestion={gestion}
                      onSupprimer={supprimer}
                      onChangerStatut={changerStatut}
                      onModifier={(evenement) => setModal({ evenement })}
                    />
                  </div>

                  <aside className="colonne-laterale">
                    <WidgetsLateraux gestion={gestion} />
                  </aside>
                </div>
              </div>
            )}

            {/* Salles et prestataires : l'administration gère, l'organisateur consulte */}
            {page === 'salles' && <PageSalles gestion={gestion} onChange={rafraichir} lectureSeule={!admin} />}
            {page === 'prestataires' && <PagePrestataires gestion={gestion} onChange={rafraichir} lectureSeule={!admin} />}
            {surGestion && (
              <PageGestionEvenements
                gestion={gestion}
                evenements={recherches}
                onChangerStatut={changerStatut}
                onModifier={(evenement) => setModal({ evenement })}
                onSupprimer={supprimer}
              />
            )}
            {page === 'invites' && <PageInvites gestion={gestion} onChange={rafraichir} />}
            {page === 'prestations' && <PagePrestations gestion={gestion} onChange={rafraichir} />}
          </main>
        </div>
      </div>

      {modal && (
        <Modal large titre={modal.evenement ? "Modifier l'événement" : 'Nouvel événement'} onClose={() => setModal(null)}>
          <FormulaireEvenement
            gestion={gestion}
            evenement={modal.evenement}
            onSave={enregistrerEvenement}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
};

export default App;
