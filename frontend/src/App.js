import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RouteAdmin, RouteUtilisateur } from './components/RoutesProtegees';
import Accueil from './pages/Accueil';
import LoginOrganisateur from './pages/LoginOrganisateur';
import LoginPrestataire from './pages/LoginPrestataire';
import Inscription from './pages/Inscription';
import MotDePasseOublie from './pages/MotDePasseOublie';
import AdminConnexion from './pages/AdminConnexion';
import EspaceUtilisateur from './espaces/EspaceUtilisateur';
import EspaceAdmin from './espaces/EspaceAdmin';

// Espace public :        /, /login/organisateur, /login/prestataire, /register, /mot-de-passe-oublie
// Espace utilisateur :   /app          (organisateur ou prestataire, selon le rôle vérifié par le backend)
// Administration :       /admin/login, /admin/dashboard, ...  (totalement séparée)
const App = () => (
  <Routes>
    <Route path="/" element={<Accueil />} />
    <Route path="/login" element={<Navigate to="/login/organisateur" replace />} />
    <Route path="/login/organisateur" element={<LoginOrganisateur />} />
    <Route path="/login/prestataire" element={<LoginPrestataire />} />
    <Route path="/register" element={<Inscription />} />
    <Route path="/mot-de-passe-oublie" element={<MotDePasseOublie />} />

    <Route path="/app" element={<RouteUtilisateur><EspaceUtilisateur /></RouteUtilisateur>} />

    <Route path="/admin/login" element={<AdminConnexion />} />
    <Route path="/admin/*" element={<RouteAdmin><EspaceAdmin /></RouteAdmin>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
