import { ChauffeurSelector } from './ChauffeurSelector';
import { ChauffeurDisponible } from '../../hooks/useChauffeursDisponibles';
import { ChauffeurProche } from '../../types';

interface ChauffeurDisponibleAdapterProps {
  chauffeurs: ChauffeurDisponible[];
  selectedChauffeur: ChauffeurDisponible | null;
  onChauffeurSelect: (chauffeur: ChauffeurDisponible) => void;
  onConfirm: () => void;
  loading: boolean;
}

const ChauffeurDisponibleAdapter = ({
  chauffeurs,
  selectedChauffeur,
  onChauffeurSelect,
  onConfirm,
  loading
}: ChauffeurDisponibleAdapterProps) => {
  // Convertir les ChauffeurDisponible vers ChauffeurProche
  const adaptedChauffeurs: ChauffeurProche[] = chauffeurs.map(chauffeur => ({
    id: chauffeur.id,
    nom: chauffeur.nom,
    prenom: chauffeur.prenom,
    telephone: chauffeur.telephone,
    photo_profil_url: chauffeur.photo_profil_url,
    note_moyenne: chauffeur.statistiques.note_moyenne || 5,
    nombre_courses: chauffeur.statistiques.courses_terminees,
    temps_arrivee: Math.floor(Math.random() * 10) + 5, // Simuler temps d'arrivée
    distance_km: Math.floor(Math.random() * 5) + 1, // Simuler distance
    vehicule_type: 'express' as const,
    vehicule_plaque: chauffeur.vehicule.plaque_immatriculation,
    vehicule_modele: `${chauffeur.vehicule.marque} ${chauffeur.vehicule.modele}`,
    disponible: chauffeur.statistiques.disponible,
    position: {
      lat: 4.0483 + Math.random() * 0.01,
      lng: 9.7043 + Math.random() * 0.01
    }
  }));

  // Convertir le chauffeur sélectionné
  const adaptedSelectedChauffeur = selectedChauffeur ? adaptedChauffeurs.find(c => c.id === selectedChauffeur.id) || null : null;

  return (
    <ChauffeurSelector
      chauffeurs={adaptedChauffeurs}
      selectedChauffeur={adaptedSelectedChauffeur}
      onChauffeurSelect={(chauffeur) => {
        const originalChauffeur = chauffeurs.find(c => c.id === chauffeur.id);
        if (originalChauffeur) {
          onChauffeurSelect(originalChauffeur);
        }
      }}
      onConfirm={onConfirm}
      loading={loading}
    />
  );
};

export { ChauffeurDisponibleAdapter };
