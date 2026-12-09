import { formaterDH, formaterDate } from './format';
import logo from '../assets/logo.png';
const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function exporterEvenements(gestion, nom, events) {
  const win = window.open('', '_blank');
  if (!win) { window.alert('Autorisez les fenêtres contextuelles pour exporter le PDF.'); return; }
  win.opener = null;
  const dh = v => esc(formaterDH(v));
  const total = key => events.reduce((sum,e) => sum + Number(e[key] || 0),0);
  const details = events.map(e => {
    const salle = gestion.getSalleParId(e.salleId);
    const invites = gestion.getInvitesParEvenement(e.id);
    const prestataires = e.prestataireIds.map(id => { const p = gestion.getPrestataireParId(id); return `<tr><td>${esc(p?.nom)}</td><td>${esc(p?.service)}</td><td>${p ? dh(p.tarif) : '—'}</td><td>${e.prestatairesConfirmes.includes(id) ? 'Confirmé' : 'En attente'}</td></tr>`; }).join('');
    return `<section><h2>${esc(e.titre)}</h2><p>Réf. EV-${esc(e.date.slice(0,4))}-${esc(String(e.id).padStart(3,'0'))} · ${esc(e.type)} · ${esc(formaterDate(e.date))} · ${esc(e.statut)}</p><h3>Salle</h3><p>${esc(salle?.nom)} · ${esc(salle?.adresse)} · Capacité : ${esc(salle?.capacite)} · Tarif : ${salle ? dh(salle.tarif) : '—'}</p><h3>Prestataires</h3><table><thead><tr><th>Nom</th><th>Service</th><th>Tarif</th><th>Confirmation</th></tr></thead><tbody>${prestataires || '<tr><td colspan="4">Aucun prestataire</td></tr>'}</tbody></table><h3>Invités</h3><p>Prévus : ${esc(e.nbInvites)} · Inscrits : ${invites.length} · Présents : ${invites.filter(i=>i.statutRSVP==='Présent').length} · Absents : ${invites.filter(i=>i.statutRSVP==='Absent').length} · En attente : ${invites.filter(i=>i.statutRSVP==='En attente').length}</p><h3>Budget</h3><p>Prévu : ${dh(e.budgetPrevu)} · Coût total : ${dh(e.budgetDepense)} · Reste : ${dh(e.calculerReste())}</p></section>`;
  }).join('');
  win.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Evently - ${esc(nom)}</title><style>@page{size:A4;margin:18mm}body{font:13px Arial,sans-serif;color:#20202a}h1,h2{color:#a30330}h3{margin-bottom:4px}header{border-bottom:3px solid #a30330;padding-bottom:12px}header img{width:110px;max-height:55px;object-fit:contain}section{margin-top:24px;border-top:1px solid #ddd;break-inside:avoid}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:7px;text-align:left}th{background:#f8e8ed}p{overflow-wrap:anywhere}@media print{button{display:none}}</style></head><body><button id="print">Imprimer / Enregistrer en PDF</button><header><img src="${esc(new URL(logo,window.location.href).href)}" alt="Evently"><h1>Rapport des événements</h1><p>Organisateur : ${esc(nom)} · Export : ${esc(new Date().toLocaleDateString('fr-FR'))}</p></header><h2>Récapitulatif</h2><p>${events.length} événement(s) · Budget prévu : ${dh(total('budgetPrevu'))} · Coût total : ${dh(total('budgetDepense'))} · Reste : ${dh(total('budgetPrevu')-total('budgetDepense'))}</p>${details || '<p>Aucun événement.</p>'}</body></html>`);
  win.document.close();
  win.document.getElementById('print').onclick = () => win.print();
}
