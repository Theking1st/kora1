import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Course, 
  CourseStatus, 
  GPSPosition, 
  CourseTrackingData, 
  GPS_TRACKING_CONFIG,
  calculateDistance,
  interpolatePosition 
} from '../types/course';

interface UseRealTimeCourseTrackingProps {
  courseId: string | null;
  isChauffeur?: boolean;
  onStatusChange?: (newStatus: CourseStatus) => void;
  onArrival?: (type: 'pickup' | 'destination') => void;
}

export function useRealTimeCourseTracking({ 
  courseId, 
  isChauffeur = false,
  onStatusChange,
  onArrival 
}: UseRealTimeCourseTrackingProps) {
  const [trackingData, setTrackingData] = useState<CourseTrackingData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUpdatingPosition, setIsUpdatingPosition] = useState(false);
  
  const trackingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const positionWatchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<GPSPosition | null>(null);

  // Démarrer le suivi
  const startTracking = useCallback(async () => {
    if (!courseId) {
      setError('ID de course requis');
      return;
    }

    try {
      console.log('🚀 === DÉMARRAGE SUIVI TEMPS RÉEL ===');
      setIsTracking(true);
      setError(null);

      // Récupérer les données initiales de la course
      const courseResponse = await fetch(`/api/courses/${courseId}`);
      const courseData = await courseResponse.json();

      if (!courseData.success) {
        throw new Error(courseData.error || 'Erreur lors de la récupération de la course');
      }

      const course = courseData.course;
      console.log('📋 Données course initiales:', course);

      // Initialiser les données de tracking
      const initialTrackingData: CourseTrackingData = {
        course: {
          ...course,
          status: course.statut
        },
        current_route: null,
        progress_percentage: 0,
        remaining_distance: 0,
        remaining_time: 0,
        is_tracking: true,
        last_update: new Date()
      };

      setTrackingData(initialTrackingData);

      // Démarrer le suivi GPS si chauffeur
      if (isChauffeur && navigator.geolocation) {
        startGPSPositionTracking();
      }

      // Démarrer le polling pour les mises à jour
      startStatusPolling();

      console.log('✅ Suivi démarré avec succès');

    } catch (error: any) {
      console.error('💥 Erreur démarrage suivi:', error);
      setError(error.message);
      setIsTracking(false);
    }
  }, [courseId, isChauffeur]);

  // Suivi de position GPS (chauffeur uniquement)
  const startGPSPositionTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Géolocalisation non supportée');
      return;
    }

    console.log('📍 Démarrage suivi GPS position...');

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 3000 // 3 secondes maximum
    };

    positionWatchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const newPosition: GPSPosition = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          timestamp: new Date(),
          accuracy: position.coords.accuracy,
          heading: position.coords.heading || undefined,
          speed: position.coords.speed || undefined
        };

        // Valider la position
        if (!isValidGPSPosition(newPosition)) {
          console.warn('⚠️ Position GPS invalide ignorée:', newPosition);
          return;
        }

        // Vérifier si la position a changé significativement
        if (lastPositionRef.current) {
          const distance = calculateDistance(lastPositionRef.current, newPosition);
          if (distance < 5) { // Moins de 5 mètres = pas de mouvement significatif
            return;
          }
        }

        lastPositionRef.current = newPosition;
        setIsUpdatingPosition(true);

        try {
          // Envoyer la position au serveur
          const response = await fetch(`/api/courses/${courseId}/location`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              latitude: newPosition.lat,
              longitude: newPosition.lng,
              accuracy: newPosition.accuracy,
              heading: newPosition.heading,
              speed: newPosition.speed
            })
          });

          const result = await response.json();
          
          if (result.success) {
            // Vérifier les changements de statut automatiques
            if (result.tracking.status_changed && result.tracking.new_status) {
              handleStatusChange(result.tracking.new_status);
              
              // Déclencher les callbacks d'arrivée
              if (result.tracking.new_status === 'ARRIVED') {
                onArrival?.('pickup');
              } else if (result.tracking.new_status === 'TRIP_COMPLETED') {
                onArrival?.('destination');
              }
            }

            // Mettre à jour les distances
            if (trackingData) {
              setTrackingData(prev => prev ? {
                ...prev,
                remaining_distance: result.tracking.distance_to_pickup || result.tracking.distance_to_destination || 0,
                last_update: new Date()
              } : null);
            }
          } else {
            console.error('❌ Erreur envoi position:', result.error);
          }

        } catch (error) {
          console.error('💥 Erreur envoi position:', error);
        } finally {
          setIsUpdatingPosition(false);
        }

      },
      (error) => {
        console.error('💥 Erreur géolocalisation:', error);
        setError(`Erreur GPS: ${error.message}`);
      },
      options
    );

  }, [courseId, trackingData, onArrival]);

  // Polling pour les mises à jour de statut (client et chauffeur)
  const startStatusPolling = useCallback(() => {
    console.log('🔄 Démarrage polling statut...');

    trackingIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/courses/${courseId}/location`);
        const data = await response.json();

        if (data.success && trackingData) {
          // Mettre à jour la position actuelle
          if (data.current_position) {
            const newPosition = data.current_position as GPSPosition;
            
            // Calculer la progression si on a une route
            let progressPercentage = trackingData.progress_percentage;
            let remainingDistance = data.distances.to_pickup || data.distances.to_destination || 0;
            
            if (trackingData.course.status === 'TRIP_STARTED' && 
                trackingData.course.estimated_trip_distance) {
              progressPercentage = Math.max(0, 100 - (remainingDistance / trackingData.course.estimated_trip_distance * 100));
            }

            setTrackingData(prev => prev ? {
              ...prev,
              course: {
                ...prev.course,
                current_chauffeur_position: newPosition,
                status: data.status
              },
              progress_percentage: progressPercentage,
              remaining_distance: remainingDistance,
              last_update: new Date()
            } : null);

            // Vérifier le changement de statut
            if (data.status !== trackingData.course.status) {
              handleStatusChange(data.status);
            }
          }

        }

      } catch (error) {
        console.error('💥 Erreur polling:', error);
      }

    }, GPS_TRACKING_CONFIG.UPDATE_INTERVAL);

  }, [courseId, trackingData]);

  // Gérer les changements de statut
  const handleStatusChange = useCallback((newStatus: CourseStatus) => {
    console.log('🔄 Changement statut détecté:', newStatus);
    
    if (trackingData && trackingData.course.status !== newStatus) {
      setTrackingData(prev => prev ? {
        ...prev,
        course: {
          ...prev.course,
          status: newStatus
        }
      } : null);

      onStatusChange?.(newStatus);
    }
  }, [trackingData, onStatusChange]);

  // Arrêter le suivi
  const stopTracking = useCallback(() => {
    console.log('🛑 === ARRÊT SUIVI TEMPS RÉEL ===');

    if (trackingIntervalRef.current) {
      clearInterval(trackingIntervalRef.current);
      trackingIntervalRef.current = null;
    }

    if (positionWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(positionWatchIdRef.current);
      positionWatchIdRef.current = null;
    }

    setIsTracking(false);
    setTrackingData(null);
    lastPositionRef.current = null;

    console.log('✅ Suivi arrêté');
  }, []);

  // Mettre à jour manuellement le statut
  const updateStatus = useCallback(async (newStatus: CourseStatus, metadata?: Record<string, any>) => {
    if (!courseId) return;

    try {
      setIsUpdatingPosition(true);

      const response = await fetch(`/api/courses/${courseId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          metadata
        })
      });

      const result = await response.json();

      if (result.success) {
        handleStatusChange(newStatus);
        
        // Mettre à jour les données de tracking
        if (trackingData && result.course) {
          setTrackingData(prev => prev ? {
            ...prev,
            course: {
              ...prev.course,
              ...result.course
            }
          } : null);
        }

        console.log('✅ Statut mis à jour:', newStatus);
      } else {
        setError(result.error || 'Erreur lors de la mise à jour du statut');
      }

    } catch (error: any) {
      console.error('💥 Erreur mise à jour statut:', error);
      setError(error.message);
    } finally {
      setIsUpdatingPosition(false);
    }
  }, [courseId, trackingData, handleStatusChange]);

  // Valider la position GPS
  const isValidGPSPosition = (position: GPSPosition): boolean => {
    return (
      !isNaN(position.lat) && !isNaN(position.lng) &&
      position.lat >= -90 && position.lat <= 90 &&
      position.lng >= -180 && position.lng <= 180 &&
      (position.accuracy === undefined || position.accuracy <= 100) // Max 100m de précision
    );
  };

  // Nettoyer au démontage
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  // Démarrer automatiquement quand courseId change
  useEffect(() => {
    if (courseId && !isTracking) {
      startTracking();
    } else if (!courseId && isTracking) {
      stopTracking();
    }
  }, [courseId, isTracking, startTracking, stopTracking]);

  return {
    trackingData,
    isTracking,
    isUpdatingPosition,
    error,
    startTracking,
    stopTracking,
    updateStatus,
    // Actions rapides
    acceptCourse: () => updateStatus('ACCEPTED'),
    startRouteToPickup: () => updateStatus('EN_ROUTE_PICKUP'),
    confirmArrival: () => updateStatus('ARRIVED'),
    startTrip: () => updateStatus('TRIP_STARTED'),
    completeTrip: () => updateStatus('TRIP_COMPLETED'),
    cancelCourse: (reason?: string) => updateStatus('CANCELLED', { reason }),
    // État actuel
    currentStatus: trackingData?.course.status,
    currentPosition: trackingData?.course.current_chauffeur_position,
    progressPercentage: trackingData?.progress_percentage || 0,
    remainingDistance: trackingData?.remaining_distance || 0,
    canStartTrip: trackingData?.course.status === 'ARRIVED',
    canCompleteTrip: trackingData?.course.status === 'TRIP_STARTED',
    isNearPickup: trackingData?.remaining_distance ? trackingData.remaining_distance <= GPS_TRACKING_CONFIG.ARRIVAL_THRESHOLD : false,
    isNearDestination: trackingData?.remaining_distance ? trackingData.remaining_distance <= GPS_TRACKING_CONFIG.ARRIVAL_THRESHOLD : false
  };
}
