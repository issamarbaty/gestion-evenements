import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

// /admin/login : page séparée, sans inscription, sans lien vers l'espace utilisateur
const AdminConnexion = () => {
  const { admin, connecterAdmin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState(false);

  if (admin) return <Navigate to="/admin/dashboard" replace />;

  const soumettre = async (e) => {
    e.preventDefault();
    setEnCours(true);
    setErreur('');
    const res = await connecterAdmin(email.trim(), password);
    setEnCours(false);
    if (res.ok) navigate('/admin/dashboard', { replace: true });
    else setErreur(res.raison);
  };

  return (
    <div className="auth-fond auth-fond-admin">
      <form className="auth-carte" onSubmit={soumettre} noValidate>
        <Logo />
        <h1>Administration</h1>
        <p className="auth-sous">Accès réservé</p>

        <div className="champ">
          <label htmlFor="admin-email">Email</label>
          <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="champ">
          <label htmlFor="admin-password">Mot de passe</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {erreur && <div className="message-budget">{erreur}</div>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={enCours}>
          {enCours ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
};

export default AdminConnexion;
