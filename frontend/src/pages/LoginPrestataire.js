import React from 'react';
import Inscription from './Inscription';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormulaireConnexion from '../components/FormulaireConnexion';
import ImageStitch from '../components/ImageStitch';
import Icone from '../components/Icones';
import Logo from '../components/Logo';

// /login/prestataire : formulaire à gauche, collage des photographies de l'espace prestataire à droite
const LoginPrestataire = () => {
  const { utilisateur } = useAuth();
  const [params] = useSearchParams();
  if (utilisateur) return <Navigate to="/app" replace />;

  return (
    <div className="auth-split auth-split-inverse">
      <section className="auth-formulaire">
        {params.get("inscription") === "1" ? <Inscription key="prestataire" integre roleInitial="prestataire" /> : <FormulaireConnexion
          titre="Bienvenue dans votre espace prestataire"
          sousTitre="Développez votre activité et proposez vos services événementiels."
          roleInscription="prestataire"
          croise={{ question: 'Vous êtes organisateur ?', action: "Accéder à l'espace organisateur", lien: '/login/organisateur' }}
        />}
      </section>

      <section className="auth-visuel">
        <ImageStitch nom="buffetMarocain" className="fond" alt="" />
        <div className="auth-voile" />
        <Link to="/"><Logo theme="sombre" /></Link>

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
