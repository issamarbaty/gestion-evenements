import React, { useState, useEffect } from 'react';
import GestionEvenementsService from './services/GestionEvenementsService';
import ListeEvenements from './components/ListeEvenements';
import './App.css';

function App() {
  const [gestion] = useState(new GestionEvenementsService());
  const [evenements, setEvenements] = useState([]);
  const [recherche, setRecherche] = useState('');

  useEffect(() => {
    chargerEvenements();
  }, []);

  const chargerEvenements = () => {
    setEvenements(gestion.getTousEvenements());
  };

  const supprimerEvenement = (id) => {
    if (window.confirm('Supprimer cet événement ?')) {
      gestion.supprimerEvenement(id);
      chargerEvenements();
    }
  };

  const changerStatut = (id, statut) => {
    gestion.changerStatut(id, statut);
    chargerEvenements();
  };

  const evenementsFiltres = recherche
    ? gestion.rechercherEvenements(recherche)
    : evenements;

  return (
    <div className="app">
      {}
      <nav className="navbar">
        <div className="navbar-inner">
          <span className="navbar-logo">Event Manager</span>
          <ul className="navbar-links">
            <li><a href="#evenements">Événements</a></li>
            <li><a href="#evenements">Salles</a></li>
            <li><a href="#evenements">Prestataires</a></li>
            <li><a href="#evenements">Invités</a></li>
          </ul>
        </div>
      </nav>

      {}
      <header className="hero">
        <h1>Vos événements, simplement.</h1>
        <p>Salles, prestataires, invités et budget. Tout au même endroit.</p>
        <a className="btn btn-primary btn-hero" href="#evenements">
          Voir les événements
        </a>
      </header>

      {}
      <main id="evenements" className="app-container">
        <input
          type="text"
          className="recherche-input"
          placeholder="Rechercher un événement (titre, type)..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />

        <ListeEvenements
          evenements={evenementsFiltres}
          gestion={gestion}
          onSupprimer={supprimerEvenement}
          onChangerStatut={changerStatut}
        />
      </main>

      {}
      <footer className="footer">
        <p>Event Manager · Projet de gestion d'événements</p>
      </footer>
    </div>
  );
}

export default App;
