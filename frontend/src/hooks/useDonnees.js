import { useCallback, useEffect, useState } from 'react';
import GestionEvenementsService from '../services/GestionEvenementsService';

// Charge les données de l'API pour un espace (utilisateur ou admin) et permet de les rafraîchir
export default function useDonnees(api) {
  const [gestion] = useState(() => new GestionEvenementsService(api));
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState('');
  const [, setVersion] = useState(0);

  const rafraichir = useCallback(async () => {
    const res = await gestion.charger();
    setErreur(res.ok ? '' : res.raison);
    setPret(true);
    setVersion(v => v + 1);
  }, [gestion]);

  useEffect(() => { rafraichir(); }, [rafraichir]);

  return { gestion, pret, erreur, rafraichir };
}
