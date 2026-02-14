import { useState, useEffect } from 'react';

interface ChauffeurDisponible {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  photo_profil_url: string | null;
  permis_conduite: string;
  statut: string;
  note_admin: string;
  vehicule: {
    marque: string;
    modele: string;
    annee: number;
    couleur: string;
    plaque_immatriculation: string;
  };
  statistiques: {
    courses_terminees: number;
    note_moyenne: number | null;
    disponible: boolean;
  };
}

export const useChauffeursDisponibles = () => {
  const [chauffeurs, setChauffeurs] = useState<ChauffeurDisponible[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChauffeurs = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/chauffeurs/disponibles');
      const data = await response.json();

      if (data.success) {
        setChauffeurs(data.chauffeurs);
      } else {
        setError(data.error || 'Erreur lors de la récupération des chauffeurs');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
      console.error('Erreur fetch chauffeurs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChauffeurs();
  }, []);

  return {
    chauffeurs,
    loading,
    error,
    refetch: fetchChauffeurs
  };
};

export type { ChauffeurDisponible };
