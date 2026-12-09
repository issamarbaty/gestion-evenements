import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiUtilisateur, normaliserErreur } from '../services/api';
export default function PageProfilOrganisateur() {
  const { utilisateur, majUtilisateur } = useAuth();
  const [v, setV] = useState({nom: utilisateur.nom, email: utilisateur.email, telephone: utilisateur.telephone || '', current_password:'', password:'', password_confirmation:''});
  const fichier = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState('');
  const [erreurs, setErreurs] = useState({});
  const [busy, setBusy] = useState(false);
  const champ = (id, label, type='text', required=false) => <div className="champ"><label htmlFor={id}>{label}</label><input id={id} type={type} required={required} value={v[id]} onChange={e=>setV(old=>({...old,[id]:e.target.value}))}/>{erreurs[id] && <span className="erreur">{erreurs[id]}</span>}</div>;
  const enregistrer = async e => {
    e.preventDefault(); setBusy(true); setMessage(''); setErreurs({});
    const d = new FormData();
    ['nom','email','telephone'].forEach(k=>d.append(k,v[k].trim()));
    if (v.password || v.current_password || v.password_confirmation) ['current_password','password','password_confirmation'].forEach(k=>d.append(k,v[k]));
    if(photo) d.append('photo',photo);
    try { const {data}=await apiUtilisateur.post('/mon-profil-organisateur',d); majUtilisateur(data.utilisateur); setV(old=>({...old,current_password:'',password:'',password_confirmation:''})); setPhoto(null); if (fichier.current) fichier.current.value = ""; setMessage('Votre profil a été mis à jour.'); }
    catch(err) { const r=normaliserErreur(err); setErreurs({...r.erreurs,generale:r.raison}); }
    finally {setBusy(false);}
  };
  return <div className="page"><header className="page-header"><h1>Mon profil</h1><p>Gérez vos informations personnelles et la sécurité de votre compte.</p></header><div className="carte profil-page"><form onSubmit={enregistrer}>
    {message && <div className="succes" role="status">{message}</div>}{erreurs.generale && <div className="message-budget" role="alert">{erreurs.generale}</div>}
    {champ('nom','Nom et prénom','text',true)}{champ('email','Adresse e-mail','email',true)}{champ('telephone','Numéro de téléphone')}
    <div className="champ"><label htmlFor="photo-organisateur">Photo de profil</label>{utilisateur.photoUrl && <img src={utilisateur.photoUrl} alt="Photo de profil" style={{width:80,height:80,objectFit:'cover',borderRadius:'50%'}}/>}<input id="photo-organisateur" ref={fichier} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files[0]||null)}/>{erreurs.photo && <span className="erreur">{erreurs.photo}</span>}</div>
    <h3>Modifier le mot de passe (facultatif)</h3>{champ('current_password','Mot de passe actuel','password')}{champ('password','Nouveau mot de passe','password')}{champ('password_confirmation','Confirmation','password')}
    <button type="submit" className="btn btn-primary" disabled={busy}>{busy?'Enregistrement…':'Enregistrer mon profil'}</button>
  </form></div></div>;
}
