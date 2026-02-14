// Types TypeScript pour Kora - Basés sur le schéma SQL PostgreSQL

export type UserRole = 'client' | 'chauffeur' | 'admin';
export type VehicleType = 'taxi' | 'moto' | 'covoiturage';
export type CourseStatus = 'en_attente_acceptation' | 'acceptee' | 'en_cours' | 'terminee' | 'annulee' | 'refusee';
export type DocumentType = 'cni' | 'casier_judiciaire' | 'permis' | 'carte_grise' | 'assurance' | 'photo_profil';
export type DocumentStatus = 'en_attente' | 'valide' | 'rejete';
export type VehicleStatus = 'actif' | 'inactif' | 'en_attente';
export type ReservationStatus = 'programmee' | 'recherche_chauffeur' | 'affectee' | 'terminee' | 'annulee';

// Base User entity
export interface User {
  id: string;
  role: UserRole;
  telephone: string;
  nom: string | null;
  prenom: string | null;
  email: string | null;
  photo_profil_url: string | null;
  verified: boolean;
  verification_date: Date | null;
  verified_by: string | null;
  rejection_reason: string | null;
  created_at: Date;
  updated_at: Date;
}

// Documents
export interface Document {
  id: string;
  user_id: string;
  type: DocumentType;
  file_url: string;
  file_name: string | null;
  file_size: number | null;
  status: DocumentStatus;
  verification_comment: string | null;
  uploaded_at: Date;
  verified_at: Date | null;
  verified_by: string | null;
  is_current: boolean;
  expires_at: Date | null;
}

// Véhicules
export interface Vehicle {
  id: string;
  chauffeur_id: string;
  proprietaire_id: string | null;
  type: VehicleType;
  plaque: string;
  modele: string | null;
  couleur: string | null;
  annee: number | null;
  carte_grise_doc_id: string | null;
  assurance_doc_id: string | null;
  status: VehicleStatus;
  created_at: Date;
}

// Courses
export interface Course {
  id: string;
  client_id: string | null;
  chauffeur_id: string | null;
  vehicule_id: string | null;
  depart_lat: number;
  depart_lng: number;
  arrivee_lat: number;
  arrivee_lng: number;
  adresse_depart: string | null;
  adresse_arrivee: string | null;
  prix_estime: number;
  prix_final: number | null;
  statut: CourseStatus;
  created_at: Date;
  started_at: Date | null;
  ended_at: Date | null;
  note_client: number | null;
  note_chauffeur: number | null;
}

// Avis
export interface Avis {
  id: string;
  course_id: string;
  auteur_id: string | null;
  cible_id: string | null;
  note: number;
  commentaire: string | null;
  created_at: Date;
}

// Positions
export interface Position {
  id: string;
  user_id: string;
  course_id: string | null;
  latitude: number;
  longitude: number;
  timestamp: Date;
}

// Validations
export interface Validation {
  id: string;
  user_id: string;
  admin_id: string;
  action: 'valider_chauffeur' | 'rejeter_chauffeur' | 'valider_document' | 'rejeter_document';
  document_id: string | null;
  commentaire: string | null;
  created_at: Date;
}

// Réservations
export interface Reservation {
  id: string;
  client_id: string;
  depart_lat: number;
  depart_lng: number;
  arrivee_lat: number;
  arrivee_lng: number;
  adresse_depart: string | null;
  adresse_arrivee: string | null;
  date_reservation: Date;
  covoiturage: boolean;
  places_disponibles: number;
  prix_par_personne: number | null;
  participants: string[];
  statut: ReservationStatus;
  chauffeur_id: string | null;
  created_at: Date;
}

// Vue chauffeur_stats
export interface ChauffeurStats {
  id: string;
  nom: string | null;
  prenom: string | null;
  photo_profil_url: string | null;
  telephone: string;
  vehicule_type: VehicleType | null;
  vehicule_plaque: string | null;
  vehicule_modele: string | null;
  nombre_courses: number;
  note_moyenne: number;
  derniers_avis: Array<{
    note: number;
    commentaire: string | null;
    client_nom: string | null;
    date: Date;
  }>;
}

// Fonction chauffeurs_proches
export interface ChauffeurProche {
  id: string;
  nom: string | null;
  prenom: string | null;
  photo_profil_url: string | null;
  note_moyenne: number;
  nombre_courses: number;
  vehicule_type: VehicleType;
  vehicule_plaque: string;
  vehicule_modele: string | null;
  distance_km: number;
  temps_arrivee: number; // en minutes
  derniers_avis: Array<{
    note: number;
    commentaire: string | null;
    client_nom: string | null;
    date: Date;
  }>;
}

// Types pour l'interface
export interface PositionGPS {
  lat: number;
  lng: number;
  adresse?: string;
}

export interface CourseInterface {
  depart: PositionGPS;
  arrivee: PositionGPS;
  prix_estime: number;
  covoiturage: boolean;
  type_vehicule: VehicleType;
}

export interface ClientSession {
  user: User;
  solde?: number;
  courses_en_cours?: Course[];
}

export interface ChauffeurSession {
  user: User;
  vehicule: Vehicle;
  en_ligne: boolean;
  course_en_cours?: Course;
}

// Types pour les formulaires
export interface LoginForm {
  telephone: string;
  password: string;
  role: UserRole;
}

export interface CourseFormData {
  depart: PositionGPS;
  arrivee: PositionGPS;
  type_vehicule: VehicleType;
  covoiturage: boolean;
}

// Types pour les états UI
export type EtatCourseUI = 'recherche' | 'estimation' | 'confirmation' | 'recherche_chauffeur' | 'en_cours' | 'terminee';

export interface MapBounds {
  ne: { lat: number; lng: number };
  sw: { lat: number; lng: number };
}

// Types pour les animations et transitions
export interface AnimationConfig {
  duration: number;
  easing: string;
  delay?: number;
}

// Types pour les notifications
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  titre: string;
  message: string;
  timestamp: Date;
  lue: boolean;
}

// Types pour les statistiques
export interface ClientStats {
  nombre_courses: number;
  depense_totale: number;
  note_moyenne: number;
  dernier_vehicule_utilise: VehicleType;
}

export interface ChauffeurStatsComplet {
  nombre_courses: number;
  revenu_total: number;
  note_moyenne: number;
  temps_connecte: number; // en minutes
  taux_acceptation: number; // pourcentage
}
