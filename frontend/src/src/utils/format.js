// src/utils/format.js
export const formaterDH = (n) => `${Number(n || 0).toLocaleString('fr-FR')} DH`;

export const formaterDate = (iso) => {
  if (!iso) return '';
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
};

// "2026-12-20" -> Date locale à minuit (évite le décalage UTC)
const versDateLocale = (iso) => {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(a, m - 1, j);
};

export const joursRestants = (iso) => {
  if (!iso) return 0;
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  return Math.round((versDateLocale(iso) - aujourdhui) / 86400000);
};

// Date ISO (YYYY-MM-DD) à "decalage" jours d'aujourd'hui
export const dateISO = (decalage = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + decalage);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
