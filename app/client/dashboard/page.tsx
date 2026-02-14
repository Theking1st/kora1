'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  GoogleMap, 
  useJsApiLoader, 
  Marker, 
  DirectionsService,
  DirectionsRenderer,
  Autocomplete
} from '@react-google-maps/api';
import { 
  Phone, 
  AlertTriangle,
  CheckCircle,
  X,
  ChevronLeft,
  Star,
  MapPin,
  Clock,
  User,
  History,
  CreditCard
} from 'lucide-react';
import { 
  User as UserType, 
  Course, 
  ChauffeurProche, 
  PositionGPS, 
  VehicleType, 
  EtatCourseUI 
} from '../../../types/index';
import { useTheme } from '../../../hooks/useTheme';

// Composants WOW Premium
import { WowHeader } from '../../../components/client/WowHeader';
import { WowResponsiveSearchPanel } from '../../../components/client/WowResponsiveSearchPanel';
import { WowResponsiveVehicleSelector } from '../../../components/client/WowResponsiveVehicleSelector';
import { WowRideCard } from '../../../components/client/WowRideCard';
import { WowMenu } from '../../../components/client/WowMenu';
import { WowResponsiveLayout } from '../../../components/client/WowResponsiveLayout';
import { WowResponsiveDashboard } from '../../../components/client/WowResponsiveDashboard';
import { PremiumConfirmationAnimation } from '../../../components/client/PremiumConfirmationAnimation';
import { RatingModal } from '../../../components/client/RatingModal';
import { SOSButton } from '../../../components/client/SOSButton';
import { TarifSelector } from '../../../components/client/TarifSelector';
import { ChauffeurSelector } from '../../../components/client/ChauffeurSelector';
import { Card, CardContent } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';

// Configuration Google Maps - Position par défaut : Douala, Cameroun
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyCrbY593deLu2Oic6xjs2BLN1UHmi2rBnQ';

const center = {
  lat: 4.0483,  // Douala
  lng: 9.7043   // Douala
};

const libraries: ('places' | 'geometry' | 'drawing')[] = ['places'];

// Mock data pour la démo - Utilisateur camerounais
// const mockUser: UserType = {
//   id: '1',
//   role: 'client',
//   telephone: '+237699123456',  // Indicatif du Cameroun
//   nom: 'Mbarga',
//   prenom: 'Jean',
//   email: 'jean.mbarga@example.com',
//   photo_profil_url: null,
//   verified: true,
//   verification_date: new Date(),
//   verified_by: 'admin',
//   rejection_reason: null,
//   created_at: new Date(),
//   updated_at: new Date()
// };

const mockChauffeurs: ChauffeurProche[] = [
  {
    id: '1',
    nom: 'Tchamba',
    prenom: 'Pierre',
    photo_profil_url: '/chauffeur1.jpg',
    note_moyenne: 4.8,
    nombre_courses: 342,
    position: { lat: 4.0583, lng: 9.7143 }, // Douala
    vehicule_plaque: 'CE 234 AB',
    temps_arrivee: 3
  },
  {
    id: '2',
    nom: 'Etoa',
    prenom: 'Marie',
    photo_profil_url: '/chauffeur2.jpg',
    note_moyenne: 4.9,
    nombre_courses: 567,
    position: { lat: 4.0383, lng: 9.6943 }, // Douala
    vehicule_plaque: 'CE 567 CD',
    temps_arrivee: 5
  },
  {
    id: '3',
    nom: 'Fotso',
    prenom: 'Alain',
    photo_profil_url: '/chauffeur3.jpg',
    note_moyenne: 4.7,
    nombre_courses: 234,
    position: { lat: 4.0483, lng: 9.7243 }, // Douala
    vehicule_plaque: 'CE 890 EF',
    temps_arrivee: 7
  }
];

export default function ClientDashboard() {
  const router = useRouter();
  const { theme } = useTheme();
  const [userPosition, setUserPosition] = useState<PositionGPS | null>(null);
  const [destination, setDestination] = useState<PositionGPS | null>(null);
  const [etatCourse, setEtatCourse] = useState<EtatCourseUI>('recherche');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>('taxi');
  const [chauffeursProches, setChauffeursProches] = useState<ChauffeurProche[]>([]);
  const [selectedChauffeur, setSelectedChauffeur] = useState<ChauffeurProche | null>(null);
  const [dbStatus, setDbStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [programme, setProgramme] = useState(false);
  const [prixEstime, setPrixEstime] = useState(0);
  const [chauffeur, setChauffeur] = useState<ChauffeurProche | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showPremiumDisplay, setShowPremiumDisplay] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [showTarifSelector, setShowTarifSelector] = useState(false);
  const [showChauffeurSelector, setShowChauffeurSelector] = useState(false);
  const [isSearchingChauffeurs, setIsSearchingChauffeurs] = useState(false);
  
  // États pour les données réelles de la base de données
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [coursesHistory, setCoursesHistory] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [showConfirmationAnimation, setShowConfirmationAnimation] = useState(false);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries,
  });

  // Charger les données depuis la base de données
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setLoading(true);
        
        // Vérifier si l'utilisateur est authentifié
        const isAuthenticated = localStorage.getItem('isAuthenticated');
        const userRole = localStorage.getItem('userRole');
        
        console.log('🔍 Auth check:', { isAuthenticated, userRole });
        
        if (!isAuthenticated || userRole !== 'client') {
          console.log('❌ Non authentifié, redirection...');
          router.push('/auth/login/client');
          return;
        }
        
        // Récupérer l'ID utilisateur depuis localStorage (stocké lors de la connexion)
        const userData = localStorage.getItem('userData');
        console.log('🔍 User data from localStorage:', userData);
        
        if (!userData) {
          console.log('❌ Pas de userData, redirection...');
          router.push('/auth/login/client');
          return;
        }
        
        const user = JSON.parse(userData);
        console.log('🔍 Parsed user from localStorage:', user);
        
        // UTILISER DIRECTEMENT LES DONNÉES LOCALSTORAGE (sans API)
        console.log('✅ Setting currentUser from localStorage:', user);
        setCurrentUser(user);
        setDbStatus('connected');
        
        // Charger l'historique des courses en arrière-plan
        try {
          const coursesResponse = await fetch(`/api/client/courses?userId=${user.id}`);
          const coursesData = await coursesResponse.json();
          
          if (coursesData.success) {
            setCoursesHistory(coursesData.courses);
          }
        } catch (error) {
          console.log('⚠️ Erreur chargement courses:', error);
        }
        
        console.log('✅ Données utilisateur chargées depuis localStorage');
        
      } catch (error) {
        setDbStatus('disconnected');
        console.error('❌ Erreur de chargement des données:', error);
        // En cas d'erreur, rediriger vers la page de connexion
        router.push('/auth/login/client');
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [router]);

  // Géolocalisation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserPosition({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            adresse: 'Votre position',
          });
        },
        (error) => {
          console.log('Géolocalisation non autorisée');
          // Position par défaut (Abidjan)
          setUserPosition({
            lat: 6.1319,
            lng: -1.2129,
            adresse: 'Plateau, Abidjan',
          });
        }
      );
    }
  }, []);

  // Gestion de la sélection de destination
  const handleDestinationSelect = (address: string) => {
    // Vérifier si userPosition existe, sinon utiliser position par défaut
    const currentPosition = userPosition || {
      lat: 6.1319,
      lng: -1.2129,
      adresse: 'Plateau, Abidjan'
    };
    
    // Simulation de sélection
    const newDestination: PositionGPS = {
      lat: currentPosition.lat + 0.01,
      lng: currentPosition.lng + 0.01,
      adresse: address,
    };
    setDestination(newDestination);

    // Calcul du prix estimé
    const distance = calculateDistance(currentPosition, newDestination);
    const basePrice = selectedVehicleType === 'taxi' ? 1500 : 800;
    const price = Math.round(basePrice + (distance * 500) * (selectedVehicleType === 'covoiturage' ? 0.7 : 1));
    setPrixEstime(price);
    setEtatCourse('estimation');
  };

  // Calcul de distance (formule de Haversine simplifiée)
  const calculateDistance = (pos1: PositionGPS, pos2: PositionGPS): number => {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
    const dLon = (pos2.lng - pos1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Gestion de la commande
  const handleCommander = async () => {
    if (!currentUser || !destination) return;

    try {
      setEtatCourse('recherche_chauffeur');
      
      // Créer la course dans la base de données
      const courseData = {
        client_id: currentUser.id,
        depart_lat: userPosition?.lat || 4.0483,
        depart_lng: userPosition?.lng || 9.7043,
        arrivee_lat: destination.lat,
        arrivee_lng: destination.lng,
        adresse_depart: userPosition?.adresse || 'Douala',
        adresse_arrivee: destination.adresse || 'Destination',
        prix_estime: prixEstime,
        vehicule_type: selectedVehicleType
      };

      const response = await fetch('/api/client/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const result = await response.json();

      if (result.success) {
        console.log('✅ Course créée:', result.course);
        
        // Rechercher des chauffeurs disponibles
        await searchChauffeurs();
        
        // Simulation de recherche (3 secondes)
        setTimeout(() => {
          const chauffeurTrouve = chauffeursProches.find(c => c.vehicule_type === selectedVehicleType) || chauffeursProches[0];
          if (chauffeurTrouve) {
            setChauffeur(chauffeurTrouve);
            setEtatCourse('en_cours');
          }
        }, 3000);
      } else {
        console.error('❌ Erreur création course:', result.error);
        setEtatCourse('recherche');
      }
    } catch (error) {
      console.error('❌ Erreur lors de la commande:', error);
      setEtatCourse('recherche');
    }
  };

  // Rechercher des chauffeurs disponibles
  const searchChauffeurs = async () => {
    if (!userPosition) {
      console.log('❌ Pas de position utilisateur');
      return;
    }

    try {
      const url = `/api/client/chauffeurs?lat=${userPosition.lat}&lng=${userPosition.lng}&rayon=5`;
      console.log('🔍 Recherche chauffeurs URL:', url);
      
      const response = await fetch(url);
      console.log('🔍 Response status:', response.status);
      console.log('🔍 Response headers:', response.headers.get('content-type'));
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('🔍 Response data:', data);

      if (data.success) {
        setChauffeursProches(data.chauffeurs);
        console.log('✅ Chauffeurs trouvés:', data.chauffeurs.length);
      } else {
        console.error('❌ API error:', data.error);
        // Fallback vers mock data
        setChauffeursProches(mockChauffeurs);
        console.log('🔄 Using mock chauffeurs');
      }
    } catch (error) {
      console.error('❌ Erreur recherche chauffeurs:', error);
      // Fallback vers mock data
      setChauffeursProches(mockChauffeurs);
      console.log('🔄 Using mock chauffeurs due to error');
    }
  };

  // Gestion de l'annulation
  const handleAnnuler = () => {
    setEtatCourse('recherche');
    setDestination(null);
    setChauffeur(null);
    setPrixEstime(0);
    setDirections(null);
  };

  // Gestion de la fin de course
  const handleTerminerCourse = () => {
    setEtatCourse('terminee');
  };

  // Gestion de la notation
  const handleRatingSubmit = (note: number, commentaire: string) => {
    setRating(note);
    setRatingComment(commentaire);
    console.log(`Note: ${note}/5, Commentaire: ${commentaire}`);
    setShowRatingModal(false);
    
    // Retour à l'état de recherche après notation
    setTimeout(() => {
      setEtatCourse('recherche');
      setDestination(null);
      setChauffeur(null);
      setPrixEstime(0);
      setDirections(null);
    }, 1000);
  };

  // Nouvelles fonctions pour le scénario complet
  
  // Gestion de la sélection de destination avec affichage du sélecteur de tarif
  const handleDestinationSelectWithTarif = (address: string) => {
    const currentPosition = userPosition || {
      lat: 6.1319,
      lng: -1.2129,
      adresse: 'Plateau, Abidjan'
    };
    
    const newDestination: PositionGPS = {
      lat: currentPosition.lat + 0.01,
      lng: currentPosition.lng + 0.01,
      adresse: address,
    };
    setDestination(newDestination);
    setShowTarifSelector(true);
    setEtatCourse('estimation');
  };

  // Gestion du changement de tarif
  const handleTarifChange = (tarif: VehicleType) => {
    setSelectedVehicleType(tarif);
    
    // Recalculer le prix si destination existe
    if (destination && userPosition) {
      const distance = calculateDistanceBetweenPoints(userPosition, destination);
      const tempsEstime = calculateTempsTrajet(distance, tarif);
      const prix = calculatePrix(distance, tempsEstime, tarif);
      setPrixEstime(prix);
    }
  };

  // Calcul de distance (formule de Haversine)
  const calculateDistanceBetweenPoints = (pos1: PositionGPS, pos2: PositionGPS): number => {
    const R = 6371; // Rayon de la Terre en km
    const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
    const dLon = (pos2.lng - pos1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Calcul du temps de trajet selon le type de véhicule
  const calculateTempsTrajet = (distance: number, vehicleType: VehicleType): number => {
    const vitessesMoyennes: Record<VehicleType, number> = {
      taxi: 30,      // 30 km/h en ville
      express: 35,    // 35 km/h (plus rapide)
      share: 25,       // 25 km/h (arrêts fréquents)
      moto: 40,       // 40 km/h (plus agile)
      moto_share: 35,  // 35 km/h
      covoiturage: 28  // 28 km/h
    };
    
    const vitesse = vitessesMoyennes[vehicleType] || 30;
    return Math.ceil((distance / vitesse) * 60); // en minutes
  };

  // Calcul du prix selon distance, temps et type de véhicule
  const calculatePrix = (distance: number, tempsMinutes: number, vehicleType: VehicleType): number => {
    const tarifs: Record<VehicleType, { prixKm: number; prixMin: number; prixMinute: number }> = {
      taxi: { prixKm: 200, prixMin: 500, prixMinute: 10 },
      express: { prixKm: 250, prixMin: 600, prixMinute: 15 },
      share: { prixKm: 120, prixMin: 300, prixMinute: 8 },
      moto: { prixKm: 150, prixMin: 400, prixMinute: 12 },
      moto_share: { prixKm: 100, prixMin: 250, prixMinute: 10 },
      covoiturage: { prixKm: 140, prixMin: 350, prixMinute: 9 }
    };
    
    const tarif = tarifs[vehicleType] || tarifs.taxi;
    
    // Prix = (distance × prixKm) + (temps × prixMinute) avec minimum du prixMin
    const prixDistance = distance * tarif.prixKm;
    const prixTemps = (tempsMinutes / 60) * tarif.prixMinute;
    const prixTotal = Math.max(tarif.prixMin, prixDistance + prixTemps);
    
    return Math.round(prixTotal);
  };

  // Gestion de la confirmation du tarif et recherche de chauffeurs
  const handleTarifConfirm = async () => {
    if (!destination || !userPosition) return;
    
    setShowTarifSelector(false);
    setIsSearchingChauffeurs(true);
    setEtatCourse('recherche_chauffeur');
    
    try {
      console.log('🔍 Recherche des chauffeurs disponibles dans la base de données...');
      
      // Appeler l'API pour récupérer les chauffeurs disponibles de la base de données
      const response = await fetch('/api/chauffeurs/disponibles', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('📋 Données reçues de l\'API:', data);
      
      if (data.success && data.chauffeurs) {
        // Convertir les chauffeurs de la base de données vers le format ChauffeurProche
        const adaptedChauffeurs = data.chauffeurs.map((chauffeur: any) => ({
          id: chauffeur.id,
          nom: chauffeur.nom,
          prenom: chauffeur.prenom,
          photo_profil_url: chauffeur.photo_profil_url,
          note_moyenne: chauffeur.statistiques.note_moyenne || 5,
          nombre_courses: chauffeur.statistiques.courses_terminees,
          temps_arrivee: Math.floor(Math.random() * 10) + 5, // Simuler temps d'arrivée
          distance_km: Math.floor(Math.random() * 5) + 1, // Simuler distance
          vehicule_type: selectedVehicleType,
          vehicule_plaque: chauffeur.vehicule.plaque_immatriculation,
          vehicule_modele: `${chauffeur.vehicule.marque} ${chauffeur.vehicule.modele}`,
          disponible: chauffeur.statistiques.disponible,
          position: {
            lat: userPosition.lat + (Math.random() - 0.5) * 0.02,
            lng: userPosition.lng + (Math.random() - 0.5) * 0.02
          },
          derniers_avis: generateMockAvis() // Garder les avis mockés pour l'instant
        }));
        
        console.log('✅ Chauffeurs adaptés:', adaptedChauffeurs);
        setChauffeursProches(adaptedChauffeurs);
        setShowChauffeurSelector(true);
      } else {
        console.error('❌ Erreur API:', data.error);
        // Utiliser les mock chauffeurs en dernier recours
        const mockWithVehicleType = mockChauffeurs.map(chauffeur => ({
          ...chauffeur,
          vehicule_type: selectedVehicleType,
          vehicule_modele: getVehicleModele(selectedVehicleType),
          derniers_avis: generateMockAvis()
        }));
        setChauffeursProches(mockWithVehicleType);
        setShowChauffeurSelector(true);
      }
    } catch (error) {
      console.error('❌ Erreur recherche chauffeurs:', error);
      // Fallback vers mock data
      const mockWithVehicleType = mockChauffeurs.map(chauffeur => ({
        ...chauffeur,
        vehicule_type: selectedVehicleType,
        vehicule_modele: getVehicleModele(selectedVehicleType),
        derniers_avis: generateMockAvis()
      }));
      setChauffeursProches(mockWithVehicleType);
      setShowChauffeurSelector(true);
    } finally {
      setIsSearchingChauffeurs(false);
    }
  };

  // Gestion de la sélection du chauffeur
  const handleChauffeurSelect = (chauffeur: ChauffeurProche) => {
    setSelectedChauffeur(chauffeur);
  };

  // Gestion de la confirmation du chauffeur
  const handleChauffeurConfirm = async () => {
    if (!selectedChauffeur || !currentUser || !destination) return;
    
    setIsConfirming(true);
    
    try {
      console.log('🚗 Création de la course avec chauffeur sélectionné...');
      
      // Créer la course avec le chauffeur sélectionné via l'API
      const courseData = {
        client_id: currentUser.id,
        chauffeur_id: selectedChauffeur.id,
        depart_lat: userPosition?.lat || 4.0483,
        depart_lng: userPosition?.lng || 9.7043,
        arrivee_lat: destination.lat,
        arrivee_lng: destination.lng,
        adresse_depart: userPosition?.adresse || 'Douala',
        adresse_arrivee: destination.adresse || 'Destination',
        prix_final: prixEstime || 1500 // Valeur par défaut si prixEstime est undefined
      };

      console.log('📋 Données de la course:', courseData);
      console.log('🔍 Validation prix_final:', courseData.prix_final);

      // Validation supplémentaire côté client
      if (!courseData.prix_final || courseData.prix_final <= 0) {
        courseData.prix_final = 1500; // Force une valeur par défaut
        console.log('⚠️ prix_final corrigé à 1500 FCFA');
      }

      const response = await fetch('/api/client/courses/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(courseData),
      });

      const result = await response.json();
      console.log('📋 Réponse création course:', result);

      if (result.success) {
        console.log('✅ Course créée avec succès:', result.course);
        setChauffeur(selectedChauffeur);
        setShowChauffeurSelector(false);
        setEtatCourse('en_cours');
        setShowConfirmationAnimation(true);
        
        // Animation de confirmation
        setTimeout(() => {
          setShowConfirmationAnimation(false);
          // Démarrer la simulation de trajet
          startTrajetSimulation();
        }, 3000);
      } else {
        console.error('❌ Erreur création course:', result.error);
        alert('Erreur lors de la création de la course: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Erreur confirmation course:', error);
      alert('Erreur lors de la confirmation de la course');
    } finally {
      setIsConfirming(false);
    }
  };

  // Simulation du trajet en temps réel
  const startTrajetSimulation = () => {
    let progression = 0;
    const interval = setInterval(() => {
      progression += 2; // 2% par seconde
      
      if (progression >= 100) {
        clearInterval(interval);
        setEtatCourse('terminee');
        setShowRatingModal(true);
      }
      
      // Mettre à jour la position du chauffeur sur la carte
      if (userPosition && destination && selectedChauffeur) {
        const currentLat = userPosition.lat + (destination.lat - userPosition.lat) * (progression / 100);
        const currentLng = userPosition.lng + (destination.lng - userPosition.lng) * (progression / 100);
        
        // Mettre à jour le marqueur du chauffeur
        setChauffeur(prev => prev ? {
          ...prev,
          position: { lat: currentLat, lng: currentLng }
        } : null);
      }
    }, 1000); // Mise à jour chaque seconde
  };

  // Fonctions utilitaires
  const getVehicleModele = (type: VehicleType): string => {
    const modeles: Record<string, string> = {
      taxi: 'Toyota Camry',
      express: 'Honda Accord',
      share: 'Toyota Corolla',
      moto: 'Honda PCX',
      moto_share: 'Yamaha MT-03',
      covoiturage: 'Toyota Hiace'
    };
    return modeles[type] || 'Véhicule standard';
  };

  const generateMockAvis = () => {
    return [
      { note: 5, commentaire: "Excellent chauffeur, très ponctuel", client_nom: "Client", date: new Date('2024-01-15') },
      { note: 4, commentaire: "Bonne course, voiture propre", client_nom: "Client", date: new Date('2024-01-10') },
      { note: 5, commentaire: "Service impeccable, je recommande", client_nom: "Client", date: new Date('2024-01-05') }
    ];
  };

  // Gestion SOS
  const handleSOSActivated = (type: 'emergency' | 'police' | 'support') => {
    console.log(`SOS Activated: ${type}`);
    
    // Logique d'alerte selon le type
    switch (type) {
      case 'emergency':
        // Appeler les urgences (117)
        window.location.href = 'tel:117';
        break;
      case 'police':
        // Contacter la police (111)
        window.location.href = 'tel:111';
        break;
      case 'support':
        // Support Kora
        window.location.href = 'tel:+2250789456100';
        // Envoyer alerte au support Kora avec position et infos course
        if (chauffeur && userPosition && currentUser) {
          const alertData = {
            type: 'SOS',
            client: currentUser.telephone,
            chauffeur: chauffeur,
            position: userPosition,
            timestamp: new Date().toISOString()
          };
          console.log('Alerte SOS envoyée:', alertData);
        }
        break;
    }
  };

  // Effet clavier pour fermer le menu et afficher l'écran premium
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowMenu(false);
        setShowPremiumDisplay(false);
      }
      // Afficher l'écran premium avec Ctrl+Shift+P
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        setShowPremiumDisplay(!showPremiumDisplay);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPremiumDisplay]);

  // Callbacks Google Maps
  const onLoadMap = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
    setAutocomplete(autocomplete);
  }, []);

  const onPlaceChanged = useCallback(() => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      if (place.formatted_address) {
        handleDestinationSelect(place.formatted_address);
      }
    }
  }, [autocomplete]);

  const directionsCallback = useCallback((response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && response) {
      setDirections(response);
    } else {
      console.error('Directions request failed:', status);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <p className="text-red-400 text-lg mb-4">Erreur de chargement des données utilisateur</p>
          <button 
            onClick={() => window.location.href = '/auth/login/client'}
            className="bg-amber-500 text-white px-6 py-2 rounded-lg hover:bg-amber-600"
          >
            Retour à la connexion
          </button>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Chargement de KoraGo...</p>
        </div>
      </div>
    );
  }

  return (
    <WowResponsiveDashboard>
      {/* Carte Google Maps */}
      <GoogleMap
        mapContainerStyle={{
          width: '100%',
          height: '100%', // La hauteur sera gérée par le conteneur responsive
        }}
        center={userPosition ? { lat: userPosition.lat, lng: userPosition.lng } : center}
        zoom={15}
        onLoad={onLoadMap}
        options={{
          zoomControl: false,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
          gestureHandling: 'cooperative',
          styles: [
            {
              featureType: 'all',
              elementType: 'geometry',
              stylers: [{ color: theme === 'dark' ? '#1a1a1a' : '#f5f5f5' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: theme === 'dark' ? '#0a0a0a' : '#e6e6e6' }]
            },
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            }
          ]
        }}
      >
        {/* Marqueur utilisateur */}
        {userPosition && (
          <Marker
            position={{ lat: userPosition.lat, lng: userPosition.lng }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#FCD34D',
              fillOpacity: 1,
              strokeColor: '#000000',
              strokeWeight: 2,
            }}
            title="Votre position"
          />
        )}

        {/* Marqueurs des chauffeurs */}
        {userPosition && chauffeursProches.map((chauffeurItem) => (
          <Marker
            key={chauffeurItem.id}
            position={{ 
              lat: (chauffeurItem as any).position?.lat || userPosition.lat + (Math.random() - 0.5) * 0.02, 
              lng: (chauffeurItem as any).position?.lng || userPosition.lng + (Math.random() - 0.5) * 0.02 
            }}
            icon={{
              url: chauffeurItem.vehicule_type === 'taxi' ? '🚗' : '🏍️',
              scaledSize: new google.maps.Size(30, 30),
            }}
            title={`${chauffeurItem.nom || ''} ${chauffeurItem.prenom || ''} - ${chauffeurItem.vehicule_plaque || ''}`}
          />
        ))}

        {/* Marqueur destination */}
        {destination && (
          <Marker
            position={{ lat: destination.lat, lng: destination.lng }}
            icon={{
              path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
              scale: 8,
              fillColor: '#EF4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }}
            title="Destination"
          />
        )}

        {/* Directions */}
        {userPosition && destination && (
          <>
            <DirectionsService
              options={{
                destination: { lat: destination.lat, lng: destination.lng },
                origin: { lat: userPosition.lat, lng: userPosition.lng },
                travelMode: google.maps.TravelMode.DRIVING,
              }}
              callback={directionsCallback}
            />
            {directions && (
              <DirectionsRenderer
                options={{
                  directions: directions,
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: '#FCD34D',
                    strokeWeight: 4,
                    strokeOpacity: 0.8,
                  },
                }}
              />
            )}
          </>
        )}
      </GoogleMap>

      {/* Affichage Premium ULTRA Responsive */}
      <WowResponsiveLayout
        isVisible={showPremiumDisplay}
        onClose={() => setShowPremiumDisplay(false)}
      />

      {/* Header WOW Premium */}
      <WowHeader 
        user={currentUser as any || { nom: 'Client', prenom: 'KoraGo', photo_profil_url: null, telephone: '+23700000000', role: 'client', verified: true }} 
        onMenuClick={() => setShowMenu(true)} 
        dbStatus={dbStatus}
      />

      {/* Menu latéral premium */}
      <WowMenu
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        user={{
          nom: currentUser?.nom || 'Client',
          prenom: currentUser?.prenom || 'KoraGo',
          photo_profil_url: currentUser?.photo_profil_url || null,
          telephone: currentUser?.telephone || '+23700000000'
        }}
      />

      {/* Panneau coulissant moderne */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        {etatCourse === 'recherche' && (
          <WowResponsiveSearchPanel
            onDestinationSelect={handleDestinationSelectWithTarif}
            recentSearches={['Bonabéri, Douala', 'Akwa, Douala', 'Aéroport International de Douala']}
          />
        )}

        {/* Sélecteur de tarif */}
        {showTarifSelector && (
          <div className="fixed inset-0 z-40 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/90 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
              <div className="mx-4 mb-4 max-h-[80vh] overflow-y-auto">
                <div className="bg-gray-900/80 backdrop-blur-2xl border border-gray-700/50 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
                  <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mt-3 mb-6"></div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className={`text-2xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        Choisissez votre tarif
                      </h3>
                      <button
                        onClick={() => setShowTarifSelector(false)}
                        className={`p-2 rounded-lg ${
                          theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        <X className={`w-5 h-5 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`} />
                      </button>
                    </div>
                    
                    <TarifSelector
                      selectedTarif={selectedVehicleType}
                      onTarifChange={handleTarifChange}
                      prixEstime={prixEstime}
                      onPrixEstimeChange={setPrixEstime}
                    />
                    
                    <div className="flex space-x-4 mt-6">
                      <Button
                        onClick={() => setShowTarifSelector(false)}
                        className={`flex-1 px-6 py-4 rounded-xl font-semibold ${
                          theme === 'dark'
                            ? 'bg-gray-700 hover:bg-gray-600 text-white'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                        }`}
                      >
                        Retour
                      </Button>
                      <Button
                        onClick={handleTarifConfirm}
                        disabled={isSearchingChauffeurs}
                        loading={isSearchingChauffeurs}
                        className={`flex-1 px-6 py-4 rounded-xl font-semibold ${
                          theme === 'dark'
                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white'
                            : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white'
                        }`}
                      >
                        {isSearchingChauffeurs ? 'Recherche...' : 'Confirmer et chercher'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {etatCourse === 'estimation' && (
          <WowResponsiveVehicleSelector
            selectedVehicle={selectedVehicleType as 'taxi' | 'moto' | 'covoiturage'}
            onVehicleSelect={(vehicle: 'taxi' | 'moto' | 'covoiturage') => setSelectedVehicleType(vehicle as VehicleType)}
            destination={destination?.adresse || ''}
          />
        )}

        {/* Sélecteur de chauffeur */}
        {showChauffeurSelector && (
          <div className="fixed inset-0 z-40 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/90 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
              <div className="mx-4 mb-4 max-h-[80vh] overflow-y-auto">
                <div className="bg-gray-900/80 backdrop-blur-2xl border border-gray-700/50 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
                  <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mt-3 mb-6"></div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className={`text-2xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        Choisissez votre chauffeur
                      </h3>
                      <button
                        onClick={() => setShowChauffeurSelector(false)}
                        className={`p-2 rounded-lg ${
                          theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        <X className={`w-5 h-5 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                        }`} />
                      </button>
                    </div>
                    
                    <ChauffeurSelector
                      chauffeurs={chauffeursProches}
                      selectedChauffeur={selectedChauffeur}
                      onChauffeurSelect={handleChauffeurSelect}
                      onConfirm={handleChauffeurConfirm}
                      loading={isConfirming}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {etatCourse === 'en_cours' && chauffeur && (
          <div className="fixed bottom-0 left-0 right-0 z-30">
            <div className="bg-gradient-to-t from-black/95 to-black/80 backdrop-blur-xl border-t border-white/20">
              <div className="p-6">
                {/* Header de la course */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-green-500">
                        {chauffeur.photo_profil_url ? (
                          <img
                            src={chauffeur.photo_profil_url}
                            alt={`${chauffeur.prenom} ${chauffeur.nom}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                            <span className="text-white font-bold">
                              {chauffeur.prenom?.[0] || 'C'}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    </div>
                    
                    <div>
                      <h3 className="text-white font-semibold">
                        {chauffeur.prenom} {chauffeur.nom}
                      </h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-300">
                        <span>{chauffeur.vehicule_plaque}</span>
                        <span>•</span>
                        <span>{getVehicleModele(selectedVehicleType)}</span>
                        <span>•</span>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="ml-1">{chauffeur.note_moyenne}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">Prix estimé</p>
                    <p className="text-white text-xl font-bold">{prixEstime} FCFA</p>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
                    <span>En route vers destination</span>
                    <span>{Math.round(Math.random() * 30 + 5)} min restantes</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${Math.round(Math.random() * 40 + 30)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Informations de trajet */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-amber-400" />
                      <div>
                        <p className="text-xs text-gray-400">Départ</p>
                        <p className="text-sm text-white font-medium">
                          {userPosition?.adresse || 'Position actuelle'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-3">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-red-400" />
                      <div>
                        <p className="text-xs text-gray-400">Destination</p>
                        <p className="text-sm text-white font-medium">
                          {destination?.adresse || 'Destination'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      // Appeler le chauffeur
                      window.location.href = `tel:+237123456789`;
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Appeler le chauffeur</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      // Partager la position
                      if (navigator.share) {
                        navigator.share({
                          title: 'Course KoraGo',
                          text: `Je suis en course avec ${chauffeur.prenom} ${chauffeur.nom} - Plaque: ${chauffeur.vehicule_plaque}`,
                          url: window.location.href
                        });
                      }
                    }}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    Partager le trajet
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {etatCourse === 'terminee' && (
          <div className="bg-black/90 backdrop-blur-xl border-t border-white/20">
            <div className="p-6">
              <div className="w-12 h-1 bg-gradient-to-r from-amber-400 to-amber-600 rounded-full mx-auto mb-6"></div>
              
              <div className="text-center py-6">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-4">
                  Course terminée !
                </h3>
                
                {/* Prix */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 mb-6">
                  <p className="text-sm text-gray-400 mb-1">Prix de la course</p>
                  <p className="text-2xl font-bold text-amber-400">
                    {prixEstime} FCFA
                  </p>
                </div>

                {/* Bouton de notation */}
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setShowRatingModal(true)}
                  className="mb-4"
                >
                  Noter votre course
                </Button>

                {/* Skip option */}
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setEtatCourse('recherche');
                    setDestination(null);
                    setChauffeur(null);
                    setPrixEstime(0);
                    setDirections(null);
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  Plus tard
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Menu latéral premium */}
      <WowMenu
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        user={{
          nom: currentUser?.nom || 'Client',
          prenom: currentUser?.prenom || 'KoraGo',
          photo_profil_url: currentUser?.photo_profil_url || null,
          telephone: currentUser?.telephone || '+23700000000'
        }}
      />

      {/* Premium Confirmation Animation */}
      <PremiumConfirmationAnimation
        isVisible={showConfirmationAnimation}
        onComplete={() => setShowConfirmationAnimation(false)}
      />

      {/* Rating Modal */}
      <RatingModal
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        onSubmit={handleRatingSubmit}
        chauffeur={chauffeur ? {
          nom: chauffeur.nom || '',
          prenom: chauffeur.prenom || '',
          photo_profil_url: chauffeur.photo_profil_url || '',
          note_moyenne: chauffeur.note_moyenne,
          vehicule_plaque: chauffeur.vehicule_plaque
        } : {
          nom: '',
          prenom: '',
          photo_profil_url: '',
          note_moyenne: 0,
          vehicule_plaque: ''
        }}
      />

      {/* SOS Button flottant */}
      {etatCourse === 'en_cours' && (
        <SOSButton
          onSOSActivated={handleSOSActivated}
          chauffeur={chauffeur ? {
            nom: chauffeur.nom || '',
            prenom: chauffeur.prenom || '',
            telephone: '',
            vehicule_plaque: chauffeur.vehicule_plaque
          } : undefined}
          userPosition={userPosition ? {
            lat: userPosition.lat,
            lng: userPosition.lng,
            adresse: userPosition.adresse || ''
          } : undefined}
        />
      )}
    </WowResponsiveDashboard>
  );
}
