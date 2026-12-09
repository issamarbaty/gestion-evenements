import SelectBas from '../components/SelectBas';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SERVICES } from '../services/GestionEvenementsService';
import Logo from '../components/Logo';

// Inscription publique : Organisateur ou Prestataire (jamais Administrateur)
const Inscription = ({ integre = false, roleInitial }) => {
  const { utilisateur, inscrire } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [v, setV] = useState({
    role: (roleInitial || params.get('role')) === 'prestataire' ? 'prestataire' : 'organisateur', nom: '', email: '', telephone: '',
    service: SERVICES[0], serviceAutre: '', tarif: '', password: '', password_confirmation: '',
  });
  const [erreurs, setErreurs] = useState({});
  const [erreurGenerale, setErreurGenerale] = useState('');
  const [enCours, setEnCours] = useState(false);

  if (utilisateur) return <Navigate to="/app" replace />;

  const maj = (nom, valeur) => {
    setV(prev => ({ ...prev, [nom]: valeur }));
    setErreurs(prev => { const s = { ...prev }; delete s[nom]; return s; });
  };
  const prestataire = v.role === 'prestataire';

  const soumettre = async (e) => {
    e.preventDefault();
    const err = {};
    if (!v.nom.trim()) err.nom = 'Le nom est obligatoire';
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) err.email = 'Email invalide';
    if (v.password.length < 8) err.password = '8 caractères minimum';
    else if (v.password !== v.password_confirmation) err.password_confirmation = 'Les mots de passe ne correspondent pas';
    if (v.telephone.trim() && !/^0\d{9}$/.test(v.telephone.trim())) err.telephone = 'Format : 0612345678';
    if (prestataire) {
      if (!v.telephone.trim()) err.telephone = 'Le téléphone est obligatoire';
      if (v.service === 'Autre' && !v.serviceAutre.trim()) err.serviceAutre = 'Précisez votre service';
      if (v.tarif === '' || isNaN(Number(v.tarif)) || Number(v.tarif) < 0) err.tarif = 'Tarif invalide';
    }
    setErreurs(err);
    if (Object.keys(err).length) return;

    setEnCours(true);
    setErreurGenerale('');
    const res = await inscrire({
      role: v.role, nom: v.nom.trim(), email: v.email.trim(), telephone: v.telephone.trim() || undefined,
      service: prestataire ? (v.service === 'Autre' ? v.serviceAutre.trim() : v.service) : undefined, tarif: prestataire ? Number(v.tarif) : undefined,
      password: v.password, password_confirmation: v.password_confirmation,
    });
    setEnCours(false);
    if (res.ok) { navigate('/app', { replace: true }); return; }
    setErreurs(res.erreurs || {});
    if (!res.erreurs || Object.keys(res.erreurs).length === 0) setErreurGenerale(res.raison);
  };

  const champ = (id, label, type = 'text', extra = {}) => (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={v[id]} onChange={(e) => maj(id, e.target.value)} {...extra} />
      {erreurs[id] && <span className="erreur">{erreurs[id]}</span>}
    </div>
  );

  const formulaire = (
      <form className={integre ? "auth-boite inscription-integree" : "auth-carte auth-large"} onSubmit={soumettre} noValidate>
        {!integre && <Logo />}
        <h1>Créer un compte</h1>

        <div className="champ">
          <div className="filtres" role="group" aria-label="Type de compte">
            <button type="button" className={`puce ${!prestataire ? 'puce-active' : ''}`} onClick={() => integre ? navigate('/login/organisateur?inscription=1') : maj('role', 'organisateur')}>Organisateur</button>
            <button type="button" className={`puce ${prestataire ? 'puce-active' : ''}`} onClick={() => integre ? navigate('/login/prestataire?inscription=1') : maj('role', 'prestataire')}>Prestataire</button>
          </div>
        </div>

        {champ('nom', prestataire ? 'Nom de votre entreprise' : 'Nom complet')}
        {champ('email', 'Email', 'email', { autoComplete: 'email' })}
        {champ('telephone', prestataire ? 'Téléphone' : 'Téléphone (optionnel)', 'text', { placeholder: '0612345678' })}

        {prestataire && (
          <div className="form-ligne">
            <div className="champ">
              <label htmlFor="service">Service</label>
              <SelectBas id="service" value={v.service} onChange={(e) => maj('service', e.target.value)}>
                {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
              </SelectBas>
              {v.service === 'Autre' && (
                <>
                  <input id="serviceAutre" type="text" placeholder="Précisez votre service" aria-label="Précisez votre service" value={v.serviceAutre} onChange={(e) => maj('serviceAutre', e.target.value)} />
                  {erreurs.serviceAutre && <span className="erreur">{erreurs.serviceAutre}</span>}
                </>
              )}
            </div>
            {champ('tarif', 'Tarif (DH)', 'number', { min: 0 })}
          </div>
        )}

        <div className="form-ligne">
          {champ('password', 'Mot de passe', 'password', { autoComplete: 'new-password' })}
          {champ('password_confirmation', 'Confirmation', 'password', { autoComplete: 'new-password' })}
        </div>

        {erreurGenerale && <div className="message-budget">{erreurGenerale}</div>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={enCours}>
          {enCours ? 'Création…' : 'Créer mon compte'}
        </button>
        <p className="auth-lien">Déjà inscrit ? <Link to={prestataire ? '/login/prestataire' : '/login/organisateur'}>Se connecter</Link></p>
      </form>
  );
  return integre ? formulaire : <div className="auth-fond">{formulaire}</div>;
};

export default Inscription;
