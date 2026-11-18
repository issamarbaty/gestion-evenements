import React, { useState } from 'react';
import GestionEvenementsService, { STATUTS } from './services/GestionEvenementsService';
import Sidebar from './components/Sidebar';
import Icone from './components/Icones';
import Statistiques from './components/Statistiques';
import ListeEvenements from './components/ListeEvenements';
import WidgetsLateraux from './components/WidgetsLateraux';
import FormulaireEvenement from './components/FormulaireEvenement';
import Modal from './components/Modal';
import PageSalles from './components/PageSalles';
import PagePrestataires from './components/PagePrestataires';
import PageInvites from './components/PageInvites';
import './App.css';

const FILTRES = ['Tous', ...STATUTS];

const TRIS = {
  date: (a, b) => a.date.localeCompare(b.date),
  budget: (a, b) => b.budgetPrevu - a.budgetPrevu,
  titre: (a, b) => a.titre.localeCompare(b.titre),
};

function App() {
  const [gestion] = useState(() => new GestionEvenementsService());
  const [, setVersion] = useState(0);
  const [page, setPage] = useState('evenements');
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState('Tous');
  const [tri, setTri] = useState('date');
  const [formulaire, setFormulaire] = useState(null); // null | { evenement }

  const rafraichir = () => setVersion(v => v + 1);

  const naviguer = (nouvellePage) => {
    setPage(nouvellePage);
    window.scrollTo(0, 0);
  };

  const supprimerEvenement = (id) => {
    if (window.confirm('Supprimer cet événement et ses invités ?')) {
      gestion.supprimerEvenement(id);
      rafraichir();
    }
  };

  const changerStatut = (id, statut) => {
    gestion.changerStatut(id, statut);
    rafraichir();
  };

  const enregistrerEvenement = (donnees) => {
    if (formulaire.evenement) gestion.modifierEvenement(formulaire.evenement.id, donnees);
    else gestion.ajouterEvenement(donnees);
    setFormulaire(null);
    rafraichir();
  };

  const reinitialiser = () => {
    if (window.confirm('Réinitialiser toutes les données (retour aux exemples) ?')) {
      gestion.reinitialiser();
      rafraichir();
    }
  };

  let evenements = recherche ? gestion.rechercherEvenements(recherche) : gestion.getTousEvenements();
  if (filtre !== 'Tous') evenements = evenements.filter(e => e.statut === filtre);
  evenements = [...evenements].sort(TRIS[tri]);

  return (
    <div className="fond">
      <div className="panneau">
        <Sidebar page={page} onNavigate={naviguer} onReset={reinitialiser} />

        <div className="contenu">
          {page === 'evenements' && (
            <main id="evenements">
              <header className="entete">
                <p className="entete-sur">Tableau de bord</p>
                <h1>
                  Organisez vos événements avec une plateforme{' '}
                  <span className="gris">plus intelligente</span>
                </h1>
                <p className="entete-texte">
                  Salles, prestataires, invités et budget : gardez le contrôle sur chaque détail, en temps réel.
                </p>
                <button className="btn btn-primary btn-hero" onClick={() => setFormulaire({ evenement: null })}>
                  Nouvel événement
                </button>
              </header>

              <Statistiques stats={gestion.getStatistiques()} />

              <div className="filtres">
                <div className="recherche">
                  <Icone nom="recherche" />
                  <input
                    type="text"
                    className="recherche-input"
                    placeholder="Rechercher un événement (titre, type)..."
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                  />
                </div>
                <label className="tri">
                  <span>Trier par</span>
                  <select value={tri} onChange={(e) => setTri(e.target.value)}>
                    <option value="date">Date</option>
                    <option value="budget">Budget</option>
                    <option value="titre">Titre</option>
                  </select>
                </label>
              </div>

              <div className="chips chips-filtres">
                {FILTRES.map(f => (
                  <button
                    key={f}
                    className={`chip ${filtre === f ? 'chip-actif' : ''}`}
                    onClick={() => setFiltre(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="colonnes">
                <section className="colonne-principale">
                  <div className="section-header">
                    <h2>Mes événements ({evenements.length})</h2>
                    <button className="btn btn-primary btn-lg" onClick={() => setFormulaire({ evenement: null })}>
                      Nouvel événement
                    </button>
                  </div>
                  <ListeEvenements
                    evenements={evenements}
                    gestion={gestion}
                    onSupprimer={supprimerEvenement}
                    onChangerStatut={changerStatut}
                    onModifier={(ev) => setFormulaire({ evenement: ev })}
                  />
                </section>

                <aside className="colonne-laterale">
                  <WidgetsLateraux gestion={gestion} />
                </aside>
              </div>
            </main>
          )}

          {page === 'salles' && <PageSalles gestion={gestion} onChange={rafraichir} />}
          {page === 'prestataires' && <PagePrestataires gestion={gestion} onChange={rafraichir} />}
          {page === 'invites' && <PageInvites gestion={gestion} onChange={rafraichir} />}
        </div>
      </div>

      {formulaire && (
        <Modal
          titre={formulaire.evenement ? "Modifier l'événement" : 'Nouvel événement'}
          onClose={() => setFormulaire(null)}
        >
          <FormulaireEvenement
            gestion={gestion}
            evenement={formulaire.evenement}
            onSave={enregistrerEvenement}
            onClose={() => setFormulaire(null)}
          />
        </Modal>
      )}
    </div>
  );
}

export default App;
