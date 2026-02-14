'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, DirectionsService, DirectionsRenderer } from '@react-google-maps/api';
import { useRealTimeCourseTracking } from '../../hooks/useRealTimeCourseTracking';
import { CourseStatus, GPS_TRACKING_CONFIG } from '../../types/course';
import { 
  Navigation, 
  MapPin, 
  Clock, 
  Phone, 
  AlertTriangle, 
  CheckCircle, 
  PlayCircle,
  Flag,
  User,
  Car
} from 'lucide-react';

interface ChauffeurCourseTrackingPanelProps {
  courseId: string | null;
  onCourseComplete?: () => void;
  onCourseCancel?: () => void;
}

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyCrbY593deLu2Oic6xjs2BLN1UHmi2rBnQ';

export function ChauffeurCourseTrackingPanel({ 
  courseId, 
  onCourseComplete, 
  onCourseCancel 
}: ChauffeurCourseTrackingPanelProps) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ['places', 'geometry'],
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsToPickup, setDirectionsToPickup] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsToDestination, setDirectionsToDestination] = useState<google.maps.DirectionsResult | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<CourseStatus | null>(null);

  const {
    trackingData,
    isTracking,
    isUpdatingPosition,
    error,
    startTracking,
    stopTracking,
    updateStatus,
    currentStatus,
    currentPosition,
    progressPercentage,
    remainingDistance,
    canStartTrip,
    canCompleteTrip,
    isNearPickup,
    isNearDestination
  } = useRealTimeCourseTracking({
    courseId,
    isChauffeur: true,
    onStatusChange: (newStatus) => {
      console.log('🔄 Statut changé:', newStatus);
    },
    onArrival: (type) => {
      console.log('🎯 Arrivée détectée:', type);
      if (type === 'pickup') {
        // Le chauffeur est arrivé au point de prise en charge
      }
    }
  });

  // Démarrer le tracking quand courseId est disponible
  useEffect(() => {
    if (courseId && !isTracking) {
      startTracking();
    }
  }, [courseId, isTracking, startTracking]);

  // Callback pour les directions vers le point de prise en charge
  const directionsToPickupCallback = useCallback((response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && response) {
      setDirectionsToPickup(response);
    } else {
      console.error('Directions vers pickup failed:', status);
    }
  }, []);

  // Callback pour les directions vers la destination
  const directionsToDestinationCallback = useCallback((response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && response) {
      setDirectionsToDestination(response);
    } else {
      console.error('Directions vers destination failed:', status);
    }
  }, []);

  // Gérer les actions de statut
  const handleStatusAction = (action: CourseStatus) => {
    setPendingAction(action);
    setShowConfirmDialog(true);
  };

  const confirmStatusAction = async () => {
    if (!pendingAction) return;

    try {
      await updateStatus(pendingAction);
      setShowConfirmDialog(false);
      setPendingAction(null);

      // Actions spécifiques
      if (pendingAction === 'TRIP_COMPLETED' && onCourseComplete) {
        onCourseComplete();
      } else if (pendingAction === 'CANCELLED' && onCourseCancel) {
        onCourseCancel();
      }

    } catch (error) {
      console.error('Erreur action statut:', error);
    }
  };

  // Rendu des informations de statut
  const renderStatusInfo = () => {
    if (!currentStatus || !trackingData) return null;

    const statusConfig = {
      'REQUESTED': {
        color: 'bg-yellow-500',
        icon: <Clock className="w-5 h-5" />,
        title: 'Course demandée',
        description: 'En attente d\'acceptation',
        action: null
      },
      'ACCEPTED': {
        color: 'bg-blue-500',
        icon: <CheckCircle className="w-5 h-5" />,
        title: 'Course acceptée',
        description: 'Préparez-vous à partir',
        action: {
          label: 'Commencer le trajet',
          status: 'EN_ROUTE_PICKUP' as CourseStatus,
          color: 'bg-blue-600 hover:bg-blue-700'
        }
      },
      'EN_ROUTE_PICKUP': {
        color: 'bg-purple-500',
        icon: <Car className="w-5 h-5" />,
        title: 'En route vers le client',
        description: `Distance: ${Math.round(remainingDistance)}m`,
        action: isNearPickup ? {
          label: 'Confirmer arrivée',
          status: 'ARRIVED' as CourseStatus,
          color: 'bg-green-600 hover:bg-green-700'
        } : null
      },
      'ARRIVED': {
        color: 'bg-green-500',
        icon: <MapPin className="w-5 h-5" />,
        title: 'Arrivé au point de prise en charge',
        description: 'En attente du passager',
        action: {
          label: 'Commencer le trajet',
          status: 'TRIP_STARTED' as CourseStatus,
          color: 'bg-green-600 hover:bg-green-700'
        }
      },
      'TRIP_STARTED': {
        color: 'bg-indigo-500',
        icon: <Navigation className="w-5 h-5" />,
        title: 'Trajet en cours',
        description: `Progression: ${Math.round(progressPercentage)}%`,
        action: isNearDestination ? {
          label: 'Terminer le trajet',
          status: 'TRIP_COMPLETED' as CourseStatus,
          color: 'bg-green-600 hover:bg-green-700'
        } : null
      },
      'TRIP_COMPLETED': {
        color: 'bg-emerald-500',
        icon: <Flag className="w-5 h-5" />,
        title: 'Trajet terminé',
        description: 'Course complétée avec succès',
        action: null
      },
      'CANCELLED': {
        color: 'bg-red-500',
        icon: <AlertTriangle className="w-5 h-5" />,
        title: 'Course annulée',
        description: 'La course a été annulée',
        action: null
      }
    };

    const config = statusConfig[currentStatus as keyof typeof statusConfig];
    if (!config) return null;

    return (
      <div className={`${config.color} text-white p-4 rounded-xl`}>
        <div className="flex items-center space-x-3 mb-2">
          {config.icon}
          <div>
            <h3 className="font-semibold">{config.title}</h3>
            <p className="text-sm opacity-90">{config.description}</p>
          </div>
        </div>
        
        {config.action && (
          <button
            onClick={() => handleStatusAction(config.action!.status)}
            disabled={isUpdatingPosition}
            className={`w-full mt-3 ${config.action.color} text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50`}
          >
            {isUpdatingPosition ? 'Mise à jour...' : config.action.label}
          </button>
        )}
      </div>
    );
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Chargement de la carte...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-white text-xl font-semibold mb-2">Erreur de suivi</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!trackingData || !trackingData.course) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Chargement de la course...</p>
        </div>
      </div>
    );
  }

  const course = trackingData.course;

  return (
    <div className="relative h-screen w-full">
      {/* Carte Google Maps */}
      <GoogleMap
        mapContainerStyle={{
          width: '100%',
          height: '100%',
        }}
        center={currentPosition || { lat: course.depart_lat, lng: course.depart_lng }}
        zoom={15}
        onLoad={setMap}
        options={{
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
          gestureHandling: 'cooperative',
          styles: [
            {
              featureType: 'all',
              elementType: 'geometry',
              stylers: [{ color: '#1a1a1a' }]
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#0a0a0a' }]
            },
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }]
            }
          ]
        }}
      >
        {/* Marqueur position actuelle du chauffeur */}
        {currentPosition && (
          <Marker
            position={currentPosition}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#3B82F6',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }}
            title="Votre position"
          />
        )}

        {/* Marqueur point de prise en charge */}
        <Marker
          position={{ lat: course.depart_lat, lng: course.depart_lng }}
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#10B981',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          }}
          title="Point de prise en charge"
        />

        {/* Marqueur destination */}
        <Marker
          position={{ lat: course.arrivee_lat, lng: course.arrivee_lng }}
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

        {/* Directions vers le point de prise en charge */}
        {currentPosition && currentStatus === 'EN_ROUTE_PICKUP' && (
          <DirectionsService
            options={{
              destination: { lat: course.depart_lat, lng: course.depart_lng },
              origin: currentPosition,
              travelMode: google.maps.TravelMode.DRIVING,
            }}
            callback={directionsToPickupCallback}
          />
        )}
        
        {directionsToPickup && currentStatus === 'EN_ROUTE_PICKUP' && (
          <DirectionsRenderer
            options={{
              directions: directionsToPickup,
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: '#3B82F6',
                strokeWeight: 4,
                strokeOpacity: 0.8,
              },
            }}
          />
        )}

        {/* Directions vers la destination */}
        {currentPosition && currentStatus === 'TRIP_STARTED' && (
          <DirectionsService
            options={{
              destination: { lat: course.arrivee_lat, lng: course.arrivee_lng },
              origin: currentPosition,
              travelMode: google.maps.TravelMode.DRIVING,
            }}
            callback={directionsToDestinationCallback}
          />
        )}
        
        {directionsToDestination && currentStatus === 'TRIP_STARTED' && (
          <DirectionsRenderer
            options={{
              directions: directionsToDestination,
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: '#10B981',
                strokeWeight: 4,
                strokeOpacity: 0.8,
              },
            }}
          />
        )}
      </GoogleMap>

      {/* Panneau d'information */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-black/80 backdrop-blur-lg border border-gray-700/50 rounded-2xl p-4 max-w-md mx-auto">
          {/* Informations client */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Client</h3>
                <p className="text-gray-400 text-sm">Course #{course.id.slice(-8)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-amber-400 font-bold">{course.prix_estime} FCFA</p>
              <p className="text-gray-400 text-xs">Prix estimé</p>
            </div>
          </div>

          {/* Statut de la course */}
          {renderStatusInfo()}

          {/* Informations de trajet */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-gray-400">Temps restant</span>
              </div>
              <p className="text-white font-semibold">
                {Math.round(remainingDistance / 13.89 / 60)} min
              </p>
            </div>
            
            <div className="bg-white/5 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-1">
                <Navigation className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-gray-400">Distance</span>
              </div>
              <p className="text-white font-semibold">
                {Math.round(remainingDistance)} m
              </p>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => window.location.href = `tel:+237123456789`}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
            >
              <Phone className="w-4 h-4" />
              <span>Appeler</span>
            </button>
            
            <button
              onClick={() => handleStatusAction('CANCELLED')}
              disabled={isUpdatingPosition}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
          </div>

          {/* Indicateur de mise à jour GPS */}
          {isUpdatingPosition && (
            <div className="flex items-center justify-center mt-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-400 ml-2">Mise à jour GPS...</span>
            </div>
          )}
        </div>
      </div>

      {/* Dialogue de confirmation */}
      {showConfirmDialog && (
        <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm mx-auto">
            <h3 className="text-white text-lg font-semibold mb-4">
              Confirmer l'action
            </h3>
            <p className="text-gray-400 mb-6">
              Êtes-vous sûr de vouloir {pendingAction === 'TRIP_COMPLETED' ? 'terminer' : 
                                     pendingAction === 'CANCELLED' ? 'annuler' :
                                     pendingAction === 'ARRIVED' ? 'confirmer l\'arrivée' :
                                     pendingAction === 'TRIP_STARTED' ? 'commencer' : 
                                     'effectuer cette action'} ?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setPendingAction(null);
                }}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmStatusAction}
                disabled={isUpdatingPosition}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {isUpdatingPosition ? 'Traitement...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
