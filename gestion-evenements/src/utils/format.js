// src/utils/format.js
export const formaterDH = (n) => `${Number(n || 0).toLocaleString('fr-FR')} DH`;

export const formaterDate = (iso) => {
  if (!iso) return '';
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
};

export const joursRestants = (iso) =>
  Math.ceil((new Date(iso) - new Date()) / 86400000);
