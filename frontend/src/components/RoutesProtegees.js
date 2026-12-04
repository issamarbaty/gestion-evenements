import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Chargement from './Chargement';
import { pageConnexionUtilisateur } from '../services/api';

// Espace Organisateur / Prestataire : connexion obligatoire
export const RouteUtilisateur = ({ children }) => {
  const { utilisateur, chargement } = useAuth();
  if (chargement) return <Chargement />;
  if (!utilisateur) return <Navigate to={pageConnexionUtilisateur()} replace />;
  return children;
};

// Espace Administration : session admin obligatoire, sinon /admin/login
// (le serveur refuse de toute façon tout accès sans rôle admin)
export const RouteAdmin = ({ children }) => {
  const { admin, chargement } = useAuth();
  if (chargement) return <Chargement />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
};
