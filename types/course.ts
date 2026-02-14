// Types pour le flux de course VTC avec gestion stricte des statuts

export type CourseStatus = 
  | 'REQUESTED'           // Course demandée par le client
  | 'ACCEPTED'            // Course acceptée par le chauffeur
  | 'EN_ROUTE_PICKUP'     // Chauffeur en route vers le point de prise en charge
  | 'ARRIVED'             // Chauffeur arrivé au point de prise en charge
  | 'TRIP_STARTED'        // Trajet commencé (passager à bord)
  | 'TRIP_COMPLETED'      // Trajet terminé
  | 'CANCELLED'           // Course annulée
  | 'NO_SHOW';            // Passager absent

export interface GPSPosition {
  lat: number;
  lng: number;
  timestamp: Date;
  accuracy?: number;
  heading?: number;
  speed?: number;
}

export interface CourseRoute {
  id: string;
  origin: GPSPosition;
  destination: GPSPosition;
  waypoints?: GPSPosition[];
  distance: number; // en mètres
  duration: number; // en secondes
  polyline: string; // encodé polyline
  created_at: Date;
}

export interface Course {
  id: string;
  client_id: string;
  chauffeur_id: string;
  status: CourseStatus;
  
  // Points GPS (compatibilité avec ancien format)
  pickup_location: GPSPosition;
  destination: GPSPosition;
  current_chauffeur_position?: GPSPosition;
  
  // Anciens noms pour compatibilité
  depart_lat?: number;
  depart_lng?: number;
  arrivee_lat?: number;
  arrivee_lng?: number;
  adresse_depart?: string;
  adresse_arrivee?: string;
  
  // Routes
  route_to_pickup?: CourseRoute;
  route_to_destination?: CourseRoute;
  
  // Timestamps
  created_at: Date;
  accepted_at?: Date;
  en_route_pickup_at?: Date;
  arrived_at?: Date;
  trip_started_at?: Date;
  trip_completed_at?: Date;
  
  // Calculs
  estimated_distance_to_pickup?: number; // mètres
  estimated_time_to_pickup?: number; // secondes
  estimated_trip_distance?: number; // mètres
  estimated_trip_duration?: number; // secondes
  actual_trip_distance?: number; // mètres
  actual_trip_duration?: number; // secondes
  
  // Prix
  estimated_price: number;
  prix_estime?: number; // Compatibilité
  final_price?: number;
  
  // Métadonnées
  notes?: string;
  payment_method?: string;
  rating_client?: number;
  rating_chauffeur?: number;
}

export interface CourseUpdate {
  course_id: string;
  status: CourseStatus;
  chauffeur_position?: GPSPosition;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface CourseTrackingData {
  course: Course;
  current_route: CourseRoute | null;
  progress_percentage: number;
  remaining_distance: number;
  remaining_time: number;
  is_tracking: boolean;
  last_update: Date;
}

// Constantes pour le suivi GPS
export const GPS_TRACKING_CONFIG = {
  UPDATE_INTERVAL: 3000, // 3 secondes
  ARRIVAL_THRESHOLD: 50, // 50 mètres
  DEVIATION_THRESHOLD: 100, // 100 mètres pour recalcul d'itinéraire
  MIN_SPEED_FOR_TRACKING: 1, // 1 km/h minimum
  MAX_SPEED_LIMIT: 200, // 200 km/h maximum (filtre)
};

export const COURSE_STATUS_TRANSITIONS: Record<CourseStatus, CourseStatus[]> = {
  'REQUESTED': ['ACCEPTED', 'CANCELLED'],
  'ACCEPTED': ['EN_ROUTE_PICKUP', 'CANCELLED'],
  'EN_ROUTE_PICKUP': ['ARRIVED', 'CANCELLED'],
  'ARRIVED': ['TRIP_STARTED', 'CANCELLED', 'NO_SHOW'],
  'TRIP_STARTED': ['TRIP_COMPLETED'],
  'TRIP_COMPLETED': [],
  'CANCELLED': [],
  'NO_SHOW': []
};

export function isValidStatusTransition(from: CourseStatus, to: CourseStatus): boolean {
  return COURSE_STATUS_TRANSITIONS[from]?.includes(to) || false;
}

export function calculateDistance(pos1: GPSPosition, pos2: GPSPosition): number {
  const R = 6371000; // Rayon de la Terre en mètres
  const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
  const dLng = (pos2.lng - pos1.lng) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(pos1.lat * Math.PI / 180) * Math.cos(pos2.lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function interpolatePosition(
  start: GPSPosition,
  end: GPSPosition,
  progress: number // 0.0 à 1.0
): GPSPosition {
  return {
    lat: start.lat + (end.lat - start.lat) * progress,
    lng: start.lng + (end.lng - start.lng) * progress,
    timestamp: new Date(),
    accuracy: Math.max(start.accuracy || 10, end.accuracy || 10),
    heading: Math.atan2(end.lng - start.lng, end.lat - start.lat) * 180 / Math.PI,
    speed: 0
  };
}
