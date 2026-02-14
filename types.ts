// Types TypeScript pour l'application VTC Kora

export type UserRole = 'client' | 'chauffeur' | 'admin';

export interface User {
  id: string;
  role: UserRole;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  photo_profil_url: string | null;
  verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Vehicule {
  id: string;
  type: 'taxi' | 'moto' | 'covoiturage';
  plaque: string;
  modele: string;
  couleur: string;
  status: 'actif' | 'en_attente' | 'suspendu';
  chauffeur_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface Document {
  id: string;
  user_id: string;
  type: 'photo_profil' | 'permis' | 'cni' | 'assurance' | 'carte_grise';
  file_url: string;
  status: 'valide' | 'en_attente' | 'rejete';
  created_at: Date;
  updated_at: Date;
}

export interface Chauffeur extends User {
  vehicules?: Vehicule[];
  documents?: Document[];
  note_moyenne: number;
  position?: {
    lat: number;
    lng: number;
  };
  disponible: boolean;
  nombre_courses: number;
}

export interface Client extends User {
  // Propriétés spécifiques au client si nécessaire
}

export interface Position {
  lat: number;
  lng: number;
  adresse: string;
}

export interface PositionGPS {
  lat: number;
  lng: number;
}

export interface Course {
  id?: string;
  client_id: string;
  chauffeur_id?: string;
  vehicule_id?: string;
  depart: Position;
  arrivee: Position;
  prix: number;
  vehicule_type: 'taxi' | 'moto' | 'covoiturage';
  statut: 'estimation' | 'recherche' | 'en_cours' | 'terminee';
  covoiturage: boolean;
  chauffeur?: Chauffeur;
  heure_programmee?: Date;
  created_at: Date;
  updated_at: Date;
}

export type EtatCourse = 'recherche' | 'estimation' | 'confirmation' | 'recherche_chauffeur' | 'en_cours' | 'terminee';

export type EtatCourseUI = 'recherche' | 'estimation' | 'confirmation' | 'recherche_chauffeur' | 'en_cours' | 'terminee';

export type VehicleType = 'taxi' | 'express' | 'share' | 'moto' | 'moto_share' | 'covoiturage';

export interface MapBounds {
  ne: { lat: number; lng: number };
  sw: { lat: number; lng: number };
}

export interface ChauffeurProche {
  id: string;
  nom: string;
  prenom: string;
  photo_profil_url: string | null;
  note_moyenne: number;
  nombre_courses: number;
  position: {
    lat: number;
    lng: number;
  };
  vehicule_plaque: string;
  temps_arrivee: number;
  vehicule_type: VehicleType;
  vehicule_modele?: string;
  derniers_avis?: Array<{
    note: number;
    commentaire: string;
    date: Date;
  }>;
}

export interface VehicleOption {
  type: VehicleType;
  nom: string;
  description: string;
  prix_base: number;
  temps_estime: number;
  icon: string;
  couleur: string;
  capacite: number;
  shareable: boolean;
}

export interface TarifOption {
  type: VehicleType;
  nom: string;
  description: string;
  prix_km: number;
  prix_min: number;
  temps_moyen: string;
  icon: string;
  couleur: string;
  disponible: boolean;
}

export interface DocumentChauffeur {
  id: string;
  chauffeur_id: string;
  type_document: 'carte_identite' | 'permis_conduire' | 'carte_grise' | 'photo_vehicule' | 'autre';
  nom_fichier: string;
  contenu: string; // Base64
  type_mime: string;
  taille: number;
  date_upload: Date;
  statut: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

export type ChauffeurStatus = 'PENDING';

export interface ChauffeurWithStatus {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo_profil_url?: string;
  statut: ChauffeurStatus;
  raison_refus?: string;
  date_validation?: Date;
  documents: DocumentChauffeur[];
  vehicule_info: {
    marque: string;
    modele: string;
    annee: number;
    couleur: string;
    plaque: string;
    type_vehicule: string;
  };
}

export interface AdminValidationAction {
  chauffeur_id: string;
  action: 'APPROVE' | 'REJECT';
  raison_refus?: string;
  admin_id: string;
  date_action: Date;
}

export interface ChauffeurNotification {
  id: string;
  chauffeur_id: string;
  type: 'PENDING' | 'APPROVED' | 'REJECTED';
  message: string;
  date_creation: Date;
  lue: boolean;
}
