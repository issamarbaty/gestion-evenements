import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormulaireConnexion from '../components/FormulaireConnexion';
import ImageStitch from '../components/ImageStitch';
import Icone from '../components/Icones';
import Logo from '../components/Logo';

// /login/prestataire : formulaire à gauche, collage des photographies de l'espace prestataire à droite
const LoginPrestataire = () => {
  const { utilisateur } = useAuth();
  if (utilisateur) return <Navigate to="/app" replace />;

  return (
    <div className="auth-split auth-split-inverse">
      <section className="auth-formulaire">
        <FormulaireConnexion
          titre="Bienvenue dans votre espace prestataire"
          sousTitre="Développez votre activité et proposez vos services événementiels."
          roleInscription="prestataire"
          croise={{ question: 'Vous êtes organisateur ?', action: "Accéder à l'espace organisateur", lien: '/login/organisateur' }}
        />
      </section>

      <section className="auth-visuel">
        <Link to="/"><Logo theme="sombre" /></Link>
        <div className="auth-collage">
          <ImageStitch nom="menuRoyal" alt="" />
          <ImageStitch nom="buffetMarocain" alt="" />
          <ImageStitch nom="cocktailVip" alt="" />
        </div>
        <div>
          <h2>Faites rayonner votre savoir-faire auprès des organisateurs.</h2>
          <div className="auth-chips">
            <div className="auth-chip"><Icone nom="event_available" taille={22} /><span><strong>Vos événements</strong><small>Planning centralisé</small></span></div>
            <div className="auth-chip"><Icone nom="verified" taille={22} /><span><strong>Confirmation en un clic</strong><small>Prestations validées</small></span></div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoginPrestataire;
