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
  Share2, 
  AlertTriangle, 
  CheckCircle, 
  Car,
  User,
  Star
} from 'lucide-react';

interface ClientCourseTrackerProps {
  courseId: string | null;
  onCourseComplete?: () => void;
  onCourseCancel?: () => void;
}

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyCrbY593deLu2Oic6xjs2BLN1UHmi2rBnQ';

export function ClientCourseTracker({ 
  courseId, 
  onCourseComplete, 
  onCourseCancel 
}: ClientCourseTrackerProps) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ['places', 'geometry'],
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsToPickup, setDirectionsToPickup] = useState<google.maps.DirectionsResult | null>(null);
  const [directionsToDestination, setDirectionsToDestination] = useState<google.maps.DirectionsResult | null>(null);
  const [showSOS, setShowSOS] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');

  const {
    trackingData,
    isTracking,
    isUpdatingPosition,
    error,
    startTracking,
    stopTracking,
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
    isChauffeur: false,
    onStatusChange: (newStatus) => {
      console.log('🔄 Statut changé:', newStatus);
      
      // Actions automatiques selon le statut
      if (newStatus === 'TRIP_COMPLETED') {
        setShowRatingModal(true);
        if (onCourseComplete) onCourseComplete();
      } else if (newStatus === 'CANCELLED') {
        if (onCourseCancel) onCourseCancel();
      }
    },
    onArrival: (type) => {
      console.log('🎯 Arrivée détectée:', type);
      if (type === 'pickup') {
        // Le chauffeur est arrivé
      } else if (type === 'destination') {
        // Le trajet est terminé
        setShowRatingModal(true);
      }
    }
  });

  // Démarrer le tracking quand courseId est disponible
  useEffect(() => {
    if (courseId && !isTracking) {
      startTracking();
    }
  }, [courseId, isTracking, startTracking]);

  // Callback pour les directions
  const directionsCallback = useCallback((response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && response) {
      if (currentStatus === 'EN_ROUTE_PICKUP') {
        setDirectionsToPickup(response);
      } else if (currentStatus === 'TRIP_STARTED') {
        setDirectionsToDestination(response);
      }
    } else {
      console.error('Directions failed:', status);
    }
  }, [currentStatus]);

  // Soumettre la notation
  const submitRating = async () => {
    if (!courseId || rating === 0) return;

    try {
      const response = await fetch(`/api/courses/${courseId}/rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating,
          comment: ratingComment
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setShowRatingModal(false);
        setRating(0);
        setRatingComment('');
      } else {
        console.error('Erreur notation:', result.error);
      }

    } catch (error) {
      console.error('Erreur soumission notation:', error);
    }
  };

  // Rendu des informations de statut
  const renderStatusInfo = () => {
    if (!currentStatus || !trackingData) return null;

    const statusConfig = {
      'REQUESTED': {
        color: 'bg-yellow-500',
        icon: <Clock className="w-5 h-5" />,
        title: 'Recherche de chauffeur',
        description: 'Nous cherchons le chauffeur idéal pour vous',
        progress: 0
      },
      'ACCEPTED': {
        color: 'bg-blue-500',
        icon: <CheckCircle className="w-5 h-5" />,
        title: 'Chauffeur trouvé',
        description: 'Le chauffeur accepte votre course',
        progress: 20
      },
      'EN_ROUTE_PICKUP': {
        color: 'bg-purple-500',
        icon: <Car className="w-5 h-5" />,
        title: 'Chauffeur en route',
        description: `Distance: ${Math.round(remainingDistance)}m`,
        progress: 40
      },
      'ARRIVED': {
        color: 'bg-green-500',
        icon: <MapPin className="w-5 h-5" />,
        title: 'Chauffeur arrivé',
        description: 'Votre chauffeur vous attend',
        progress: 60
      },
      'TRIP_STARTED': {
        color: 'bg-indigo-500',
        icon: <Navigation className="w-5 h-5" />,
        title: 'Trajet en cours',
        description: `Progression: ${Math.round(progressPercentage)}%`,
        progress: progressPercentage
      },
      'TRIP_COMPLETED': {
        color: 'bg-emerald-500',
        icon: <CheckCircle className="w-5 h-5" />,
        title: 'Trajet terminé',
        description: 'Course complétée avec succès',
        progress: 100
      },
      'CANCELLED': {
        color: 'bg-red-500',
        icon: <AlertTriangle className="w-5 h-5" />,
        title: 'Course annulée',
        description: 'La course a été annulée',
        progress: 0
      }
    };

    const config = statusConfig[currentStatus as keyof typeof statusConfig];
    if (!config) return null;

    return (
      <div className={`${config.color} text-white p-4 rounded-xl`}>
        <div className="flex items-center space-x-3 mb-3">
          {config.icon}
          <div>
            <h3 className="font-semibold">{config.title}</h3>
            <p className="text-sm opacity-90">{config.description}</p>
          </div>
        </div>
        
        {/* Barre de progression */}
        {config.progress > 0 && (
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-1000"
              style={{ width: `${config.progress}%` }}
            ></div>
          </div>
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
        {/* Marqueur position du chauffeur */}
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
            title="Position du chauffeur"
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

        {/* Directions dynamiques */}
        {currentPosition && (
          <DirectionsService
            options={{
              destination: currentStatus === 'TRIP_STARTED' 
                ? { lat: course.arrivee_lat, lng: course.arrivee_lng }
                : { lat: course.depart_lat, lng: course.depart_lng },
              origin: currentPosition,
              travelMode: google.maps.TravelMode.DRIVING,
            }}
            callback={directionsCallback}
          />
        )}
        
        {(directionsToPickup || directionsToDestination) && (
          <DirectionsRenderer
            options={{
              directions: directionsToPickup || directionsToDestination,
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: currentStatus === 'TRIP_STARTED' ? '#10B981' : '#3B82F6',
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
          {/* Informations chauffeur */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-600 rounded-full overflow-hidden">
                {/* Ici vous pourriez afficher la photo du chauffeur */}
                <div className="w-full h-full bg-gray-600 flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-white font-semibold">Chauffeur KoraGo</h3>
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-gray-400 text-sm">4.8</span>
                </div>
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

          {/* Actions */}
          <div className="flex space-x-2 mt-4">
            <button
              onClick={() => window.location.href = `tel:+237123456789`}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
            >
              <Phone className="w-4 h-4" />
              <span>Appeler</span>
            </button>
            
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'Course KoraGo',
                    text: `Je suis en course KoraGo - Course #${course.id.slice(-8)}`,
                    url: window.location.href
                  });
                }
              }}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1"
            >
              <Share2 className="w-4 h-4" />
              <span>Partager</span>
            </button>
            
            <button
              onClick={() => setShowSOS(true)}
              className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors"
            >
              SOS
            </button>
          </div>

          {/* Indicateur de mise à jour */}
          {isUpdatingPosition && (
            <div className="flex items-center justify-center mt-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-400 ml-2">Suivi en temps réel...</span>
            </div>
          )}
        </div>
      </div>

      {/* Panneau SOS */}
      {showSOS && (
        <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm mx-auto">
            <h3 className="text-white text-xl font-bold mb-4">Alerte SOS</h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  window.location.href = 'tel:117';
                  setShowSOS(false);
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-medium"
              >
                Urgences (117)
              </button>
              <button
                onClick={() => {
                  window.location.href = 'tel:111';
                  setShowSOS(false);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium"
              >
                Police (111)
              </button>
              <button
                onClick={() => {
                  window.location.href = 'tel:+237699123456';
                  setShowSOS(false);
                }}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-lg font-medium"
              >
                Support KoraGo
              </button>
            </div>
            <button
              onClick={() => setShowSOS(false)}
              className="w-full mt-4 text-gray-400 hover:text-white"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Modal de notation */}
      {showRatingModal && (
        <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-sm mx-auto">
            <h3 className="text-white text-xl font-bold mb-4">Noter votre course</h3>
            
            {/* Étoiles de notation */}
            <div className="flex justify-center space-x-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="text-3xl transition-colors"
                >
                  <Star 
                    className={`w-8 h-8 ${
                      star <= rating 
                        ? 'text-yellow-400 fill-current' 
                        : 'text-gray-600'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Commentaire */}
            <textarea
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              placeholder="Partagez votre expérience..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 resize-none"
              rows={4}
            />

            {/* Actions */}
            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setRating(0);
                  setRatingComment('');
                }}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Plus tard
              </button>
              <button
                onClick={submitRating}
                disabled={rating === 0}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                Envoyer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
