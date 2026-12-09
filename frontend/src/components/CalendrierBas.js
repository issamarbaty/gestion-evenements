import React, { useState, useEffect, useRef, useId } from 'react';
import SelectBas from './SelectBas';
const mois = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const iso = (y,m,d) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
export default function CalendrierBas({id,value,min,onChange}) {
  const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Casablanca'});
  const [open,setOpen] = useState(false);
  const [view,setView] = useState(() => (value || min || today).slice(0,7));
  const root = useRef(null), trigger = useRef(null);
  const panelId = useId();
  const [year,month] = view.split('-').map(Number);
  const offset = (new Date(year,month-1,1).getDay()+6)%7;
  const count = new Date(year,month,0).getDate();
  const move = delta => { const d = new Date(year,month-1+delta,1); setView(iso(d.getFullYear(),d.getMonth(),1).slice(0,7)); };
  const choose = date => { onChange({target:{value:date,id}}); setOpen(false); trigger.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const close = e => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown',close);
    return () => document.removeEventListener('pointerdown',close);
  },[open]);
  return <div className="select-bas calendrier-bas" ref={root} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{if(e.key==='Escape'&&open){e.stopPropagation();setOpen(false);trigger.current?.focus();}}}>
    <button type="button" id={id} ref={trigger} className="select-bas-trigger" aria-expanded={open} aria-controls={open?panelId:undefined} onClick={()=>{if(!open)setView((value||min||today).slice(0,7));setOpen(!open);}}><span>{value?value.split('-').reverse().join('/'):'jj/mm/aaaa'}</span><span className="select-bas-arrow" aria-hidden="true">▦</span></button>
    {open && <div id={panelId} className="calendrier-panel" role="group" aria-label="Choisir une date">
      <div className="calendrier-nav"><button type="button" aria-label="Mois précédent" onClick={()=>move(-1)}>‹</button><strong>{mois[month-1]} {year}</strong><button type="button" aria-label="Mois suivant" onClick={()=>move(1)}>›</button></div>
      <div className="calendrier-selects"><SelectBas value={String(month)} onChange={e=>setView(iso(year,Number(e.target.value)-1,1).slice(0,7))}>{mois.map((m,i)=><option key={m} value={i+1}>{m}</option>)}</SelectBas><SelectBas value={String(year)} onChange={e=>setView(iso(Number(e.target.value),month-1,1).slice(0,7))}>{Array.from({length:Math.max(21,year-Number(today.slice(0,4))+11)},(_,i)=>Math.min(year,Number(today.slice(0,4))-5)+i).map(y=><option key={y} value={y}>{y}</option>)}</SelectBas></div>
      <div className="calendrier-grid">{['Lu','Ma','Me','Je','Ve','Sa','Di'].map(d=><span key={d}>{d}</span>)}{Array.from({length:offset},(_,i)=><span key={`empty${i}`}/>)}{Array.from({length:count},(_,i)=>{const date=iso(year,month-1,i+1);return <button type="button" key={date} disabled={Boolean(min&&date<min&&date!==value)} aria-label={date} aria-pressed={date===value} onClick={()=>choose(date)}>{i+1}</button>;})}</div>
      <div className="calendrier-nav"><button type="button" onClick={()=>choose('')}>Effacer</button><button type="button" disabled={Boolean(min&&today<min)} onClick={()=>choose(today)}>Aujourd'hui</button></div>
    </div>}
  </div>;
}
