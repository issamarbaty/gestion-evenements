import React from 'react';
import { Link } from 'react-router-dom';
import Icone from '../components/Icones';
import Logo from '../components/Logo';
import { pageConnexionUtilisateur } from '../services/api';

const MotDePasseOublie = () => (
  <div className="auth-fond">
    <div className="auth-carte">
      <Logo />
      <h1>Mot de passe oublié ?</h1>
      <p className="auth-sous">La réinitialisation automatique par email n'est pas encore activée.</p>
      <div className="message-vide">
        <strong>Que faire ?</strong>
        <span>Contactez l'administration d'Evently : elle peut définir un nouveau mot de passe pour votre compte.</span>
      </div>
      <Link className="auth-retour" to={pageConnexionUtilisateur()}><Icone nom="arrow_back" taille={16} />Retour à la connexion</Link>
    </div>
  </div>
);

export default MotDePasseOublie;
