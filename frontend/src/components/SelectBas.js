import React, { useState, useRef, useEffect, useId } from 'react';

// Liste en flux normal : elle s'ouvre toujours sous le champ, y compris dans une modal.
export default function SelectBas({ id, value, onChange, children, className = '', disabled = false }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const listId = useId();
  const options = React.Children.toArray(children).filter(React.isValidElement);
  const val = o => String(o.props.value ?? o.props.children);
  const selected = options.find(o => val(o) === String(value));
  useEffect(() => {
    if (!open) return;
    const close = e => { if (!root.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  return <div ref={root} className="select-bas" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={e => {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); trigger.current?.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      const items = Array.from(root.current.querySelectorAll('.select-bas-option:not(:disabled)'));
      const i = items.indexOf(document.activeElement);
      const next = i < 0 ? (e.key === 'ArrowDown' ? 0 : items.length - 1) : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
  }}>
    <button ref={trigger} id={id} type="button" disabled={disabled} className={`select-bas-trigger ${className}`} aria-expanded={open} aria-controls={open ? listId : undefined} onClick={() => setOpen(v => !v)}>
      <span>{selected?.props.children ?? options[0]?.props.children ?? 'Sélectionner…'}</span><span aria-hidden="true" className="select-bas-arrow">⌄</span>
    </button>
    {open && <div id={listId} className="select-bas-menu" role="group" aria-label="Options">
      {options.map((o, i) => <button key={o.key ?? i} type="button" className="select-bas-option" disabled={o.props.disabled} aria-pressed={val(o) === String(value)} onClick={() => { setOpen(false); trigger.current?.focus(); if (val(o) !== String(value)) onChange?.({ target: { value: val(o), id } }); }}><span aria-hidden="true">{val(o) === String(value) ? '✓' : ''}</span><span>{o.props.children}</span></button>)}
    </div>}
  </div>;
}
