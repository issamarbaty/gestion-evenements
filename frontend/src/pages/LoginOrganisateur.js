import React from 'react';
import Inscription from './Inscription';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormulaireConnexion from '../components/FormulaireConnexion';
import ImageStitch from '../components/ImageStitch';
import Icone from '../components/Icones';
import Logo from '../components/Logo';

// /login/organisateur : composition photo « salle de réception » à gauche, formulaire à droite
const LoginOrganisateur = () => {
  const { utilisateur } = useAuth();
  const [params] = useSearchParams();
  if (utilisateur) return <Navigate to="/app" replace />;

  return (
    <div className="auth-split">
      <section className="auth-visuel">
        <ImageStitch nom="salleAtlasMariage" className="fond" alt="" />
        <div className="auth-voile" />
        <Link to="/"><Logo theme="sombre" /></Link>
        <div>
          <h2>Planifiez, budgétez et réussissez chaque événement.</h2>
          <p>Choisissez la salle idéale, engagez vos prestataires et suivez vos invités depuis un seul tableau de bord.</p>
          <div className="auth-chips">
            <div className="auth-chip"><Icone nom="event_available" taille={22} /><span><strong>Événements</strong><small>Suivi des statuts</small></span></div>
            <div className="auth-chip"><Icone nom="payments" taille={22} /><span><strong>Budget maîtrisé</strong><small>Prix en temps réel</small></span></div>
            <div className="auth-chip"><Icone nom="mail" taille={22} /><span><strong>Invitations</strong><small>RSVP centralisés</small></span></div>
          </div>
        </div>
      </section>

      <section className="auth-formulaire">
        {params.get("inscription") === "1" ? <Inscription key="organisateur" integre roleInitial="organisateur" /> : <FormulaireConnexion
          titre="Bienvenue dans votre espace organisateur"
          sousTitre="Gérez vos événements et donnez vie à vos projets."
          roleInscription="organisateur"
          croise={{ question: 'Vous êtes prestataire ?', action: "Accéder à l'espace prestataire", lien: '/login/prestataire' }}
        />}
      </section>
    </div>
  );
};

export default LoginOrganisateur;
