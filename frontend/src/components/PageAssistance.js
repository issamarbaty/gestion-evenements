import SelectBas from './SelectBas';
import React, { useEffect, useState, useCallback } from 'react';
import { apiAdmin, apiUtilisateur, normaliserErreur } from '../services/api';
const vide = { type: 'Question', sujet: '', message: '' };
export default function PageAssistance({ admin = false }) {
  const api = admin ? apiAdmin : apiUtilisateur;
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(vide);
  const [reponses, setReponses] = useState({});
  const [erreur, setErreur] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const charger = useCallback(async () => {
    setLoading(true); setErreur('');
    try { setTickets((await api.get('/assistance')).data); }
    catch(e) { setErreur(normaliserErreur(e).raison); }
    finally { setLoading(false); }
  }, [api]);
  useEffect(() => { charger(); }, [charger]);
  const envoyer = async (e, id) => {
    e.preventDefault(); setBusy(true); setErreur('');
    try {
      if (admin) { await api.patch(`/admin/assistance/${id}`, { reponse: reponses[id] }); setReponses(p => ({...p, [id]: ''})); }
      else { await api.post('/assistance', form); setForm(vide); }
      await charger();
    } catch(e) { setErreur(normaliserErreur(e).raison); } finally { setBusy(false); }
  };
  return <div className="page assistance-page">
    <header className="page-header"><h1>Assistance</h1><p>{admin ? 'Consultez les demandes et répondez aux utilisateurs.' : 'Une question ou une réclamation ? Contactez notre équipe.'}</p></header>
    {erreur && <div role="alert" className="message-budget">{erreur}</div>}
    {!admin && <form className="carte formulaire" onSubmit={envoyer}><h2>Nouvelle demande</h2>
      <div className="champ"><label htmlFor="ticket-type">Type</label><SelectBas id="ticket-type" value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{['Question','Réclamation','Autre'].map(t=><option key={t}>{t}</option>)}</SelectBas></div>
      <div className="champ"><label htmlFor="ticket-sujet">Sujet</label><input id="ticket-sujet" required maxLength={150} value={form.sujet} onChange={e=>setForm({...form,sujet:e.target.value})}/></div>
      <div className="champ"><label htmlFor="ticket-message">Message</label><textarea id="ticket-message" required maxLength={5000} rows={5} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></div>
      <div className="form-actions"><button className="btn btn-primary" disabled={busy}>Envoyer la demande</button></div></form>}
    <div className="section-header"><h2>{admin ? 'Demandes reçues' : 'Mes demandes'}</h2><button className="btn btn-ghost" onClick={charger}>Actualiser</button></div>
    {loading ? <p>Chargement…</p> : tickets.length === 0 ? <div className="carte">Aucune demande pour le moment.</div> : tickets.map(t=><article key={t.id} className="carte ticket"><div className="ticket-entete"><div><small>#{t.id} · {t.type}{admin && ` · ${t.auteur} (${t.role})`}</small><h3>{t.sujet}</h3></div><span className={`ticket-statut ${t.reponse ? 'ticket-repondu' : ''}`}>{t.reponse ? 'Répondu' : 'En attente'}</span></div><p className="ticket-message">{t.message}</p>{t.reponse && <div className="ticket-reponse"><strong>Réponse de l’administration</strong><p>{t.reponse}</p></div>}{admin && <form className="formulaire" onSubmit={e=>envoyer(e,t.id)}><div className="champ"><label htmlFor={`rep-${t.id}`}>Réponse</label><textarea id={`rep-${t.id}`} required rows={3} maxLength={5000} value={reponses[t.id] || ''} onChange={e=>setReponses({...reponses,[t.id]:e.target.value})}/></div><div className="form-actions"><button className="btn btn-primary" disabled={busy}>{t.reponse ? 'Modifier la réponse' : 'Répondre'}</button></div></form>}</article>)}
  </div>;
}
