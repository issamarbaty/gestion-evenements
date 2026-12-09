import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icone from './Icones';

// Formulaire de connexion partagé (email, mot de passe masquable, lien d'oubli, inscription).
// Le rôle réel est vérifié par le backend : l'utilisateur arrive dans l'espace de son vrai rôle.
const FormulaireConnexion = ({ titre, sousTitre, roleInscription, croise }) => {
  const { connecter } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [voir, setVoir] = useState(false);
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  const soumettre = async (e) => {
    e.preventDefault();
    setEnCours(true);
    setErreur('');
    const res = await connecter(email.trim(), password, roleInscription);
    setEnCours(false);
    if (res.ok) navigate('/app', { replace: true });
    else setErreur(res.raison);
  };

  return (
    <form className="auth-boite" onSubmit={soumettre} noValidate>
      <div>
        <h1>{titre}</h1>
        <p className="auth-sous" style={{ marginTop: 8 }}>{sousTitre}</p>
      </div>

      <div className="champ">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="champ">
        <label htmlFor="password">Mot de passe</label>
        <div className="mdp-champ">
          <input id="password" type={voir ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="mdp-oeil" onClick={() => setVoir(!voir)} aria-label={voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
            <Icone nom={voir ? 'visibility_off' : 'visibility'} taille={20} />
          </button>
        </div>
      </div>

      <div className="auth-options"><span /><Link to="/mot-de-passe-oublie">Mot de passe oublié ?</Link></div>

      {erreur && <div className="message-budget">{erreur}</div>}

      <button type="submit" className="btn btn-primary btn-lg btn-bloc" disabled={enCours}>
        {enCours ? 'Connexion…' : 'Se connecter'}
      </button>
      <p className="auth-lien">Pas encore de compte ? <Link to={`/login/${roleInscription}?inscription=1`}>Créer un compte</Link></p>
      <p className="auth-croise">{croise.question} <Link to={croise.lien}>{croise.action} →</Link></p>
    </form>
  );
};

export default FormulaireConnexion;
