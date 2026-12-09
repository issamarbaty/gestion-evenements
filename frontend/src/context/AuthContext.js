import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiAdmin, apiPublic, apiUtilisateur, effacerToken, ecrireToken, lireToken, memoriserRole, normaliserErreur } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Deux sessions indépendantes : "utilisateur" (organisateur/prestataire) et "admin"
export const AuthProvider = ({ children }) => {
  const [utilisateur, setUtilisateur] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [chargement, setChargement] = useState(true);

  // au démarrage : on vérifie les tokens auprès du serveur (le rôle vient du serveur, pas du navigateur)
  useEffect(() => {
    const verifier = async () => {
      if (lireToken('utilisateur')) {
        try {
          const { data } = await apiUtilisateur.get('/me');
          if (data.role === 'admin') effacerToken('utilisateur');
          else setUtilisateur(data);
        } catch (e) { effacerToken('utilisateur'); }
      }
      if (lireToken('admin')) {
        try {
          const { data } = await apiAdmin.get('/me');
          if (data.role === 'admin') setAdmin(data);
          else effacerToken('admin');
        } catch (e) { effacerToken('admin'); }
      }
      setChargement(false);
    };
    verifier();
  }, []);

  const demander = async (client, espace, url, corps, definir) => {
    try {
      const { data } = await client.post(url, corps);
      ecrireToken(espace, data.token);
      if (espace === 'utilisateur') memoriserRole(data.utilisateur.role);
      definir(data.utilisateur);
      return { ok: true, utilisateur: data.utilisateur };
    } catch (e) {
      return { ok: false, ...normaliserErreur(e) };
    }
  };

  // role = espace de connexion visité ('organisateur' | 'prestataire') : le serveur refuse un compte d'un autre rôle
  const connecter = (email, password, role) =>
    demander(apiPublic, 'utilisateur', `/login/${role}`, { email, password }, setUtilisateur);
  const inscrire = (donnees) =>
    demander(apiPublic, 'utilisateur', '/register', donnees, setUtilisateur);
  const connecterAdmin = (email, password) =>
    demander(apiPublic, 'admin', '/admin/login', { email, password }, setAdmin);

  const deconnecter = async () => {
    try { await apiUtilisateur.post('/logout'); } catch (e) { /* token déjà invalide */ }
    effacerToken('utilisateur');
    setUtilisateur(null);
  };
  const deconnecterAdmin = async () => {
    try { await apiAdmin.post('/logout'); } catch (e) { /* token déjà invalide */ }
    effacerToken('admin');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{
      utilisateur, admin, chargement, majUtilisateur: setUtilisateur,
      connecter, inscrire, deconnecter, connecterAdmin, deconnecterAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
