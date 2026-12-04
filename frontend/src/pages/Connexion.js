import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

// Connexion des Organisateurs et des Prestataires (aucun lien vers l'administration)
const Connexion = () => {
  const { utilisateur, connecter } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  if (utilisateur) return <Navigate to="/" replace />;

  const soumettre = async (e) => {
    e.preventDefault();
    setEnCours(true);
    setErreur('');
    const res = await connecter(email.trim(), password);
    setEnCours(false);
    if (res.ok) navigate('/', { replace: true });
    else setErreur(res.raison);
  };

  return (
    <div className="auth-fond">
      <form className="auth-carte" onSubmit={soumettre} noValidate>
        <img className="auth-logo" src={logo} alt="" />
        <h1>Connexion à Evently</h1>
        <p className="auth-sous">Organisateurs et prestataires</p>

        <div className="champ">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="champ">
          <label htmlFor="password">Mot de passe</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {erreur && <div className="message-budget">{erreur}</div>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={enCours}>
          {enCours ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="auth-lien">Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
      </form>
    </div>
  );
};

export default Connexion;
