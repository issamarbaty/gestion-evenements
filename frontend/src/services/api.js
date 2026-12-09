import axios from 'axios';

export const URL_API = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

// Deux espaces = deux sessions totalement séparées (jamais le même token)
const CLES = { utilisateur: 'evently_token', admin: 'evently_admin_token' };

export const lireToken = (espace) => {
  try { return localStorage.getItem(CLES[espace]); } catch (e) { return null; }
};
export const ecrireToken = (espace, token) => {
  try { localStorage.setItem(CLES[espace], token); } catch (e) { /* stockage indisponible */ }
};
// page de connexion de l'espace utilisateur selon le dernier rôle connu (jamais l'admin)
export const memoriserRole = (role) => { try { localStorage.setItem('evently_role', role); } catch (e) { /* ignore */ } };
export const pageConnexionUtilisateur = () => {
  try { return localStorage.getItem('evently_role') === 'prestataire' ? '/login/prestataire' : '/login/organisateur'; } catch (e) { return '/login/organisateur'; }
};

export const effacerToken = (espace) => {
  try { localStorage.removeItem(CLES[espace]); } catch (e) { /* ignore */ }
};

const creerClient = (espace, pageConnexion) => {
  const client = axios.create({ baseURL: URL_API, headers: { Accept: 'application/json' } });

  client.interceptors.request.use((config) => {
    const token = lireToken(espace);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // session expirée ou révoquée -> retour à la page de connexion de CET espace
  client.interceptors.response.use(
    (reponse) => reponse,
    (erreur) => {
      const url = (erreur.config && erreur.config.url) || '';
      if (erreur.response && erreur.response.status === 401 && !url.includes('login')) {
        effacerToken(espace);
        window.location.assign(typeof pageConnexion === 'function' ? pageConnexion() : pageConnexion);
      }
      return Promise.reject(erreur);
    }
  );
  return client;
};

export const apiUtilisateur = creerClient('utilisateur', pageConnexionUtilisateur);
// appels publics (vitrine) : aucun token
export const apiPublic = axios.create({ baseURL: URL_API, headers: { Accept: 'application/json' } });
export const apiAdmin = creerClient('admin', '/admin/login');

// Erreur axios -> { raison, erreurs: { champ: message } }
export const normaliserErreur = (e) => {
  const reponse = e.response;
  if (reponse && reponse.status === 422 && reponse.data && reponse.data.errors) {
    const erreurs = {};
    Object.keys(reponse.data.errors).forEach(k => { erreurs[k] = reponse.data.errors[k][0]; });
    return { raison: Object.values(erreurs)[0] || reponse.data.message, erreurs };
  }
  if (reponse && reponse.status === 503) {
    return { raison: reponse.data?.message || 'Service indisponible.', erreurs: {} };
  }
  if (reponse && reponse.status >= 500) {
    return { raison: 'Erreur serveur. Vérifiez Laravel et MySQL.', erreurs: {} };
  }
  if (reponse) {
    return { raison: (reponse.data && reponse.data.message) || `Erreur serveur (${reponse.status})`, erreurs: {} };
  }
  return { raison: 'Impossible de joindre le serveur. Vérifiez que Laravel est lancé.', erreurs: {} };
};
