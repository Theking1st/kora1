// Fonctions API pour KoraGo Client

export interface ChauffeurAPI {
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
  distance_km: number;
  temps_arrivee: number;
}

export interface CourseAPI {
  id: string;
  client_id: string;
  prix: number;
  vehicule_type: string;
  statut: string;
  created_at: string;
}

// API pour récupérer les chauffeurs proches
export async function fetchChauffeursProches(
  lat: number, 
  lng: number, 
  rayonKm: number = 5
): Promise<ChauffeurAPI[]> {
  try {
    const response = await fetch(
      `/api/chauffeurs?lat=${lat}&lng=${lng}&rayon=${rayonKm}`
    );
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des chauffeurs');
    }
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Erreur API chauffeurs:', error);
    return [];
  }
}

// API pour créer une nouvelle course
export async function createCourse(courseData: {
  clientId: string;
  departLat: number;
  departLng: number;
  departAdresse: string;
  arriveeLat: number;
  arriveeLng: number;
  arriveeAdresse: string;
  prix: number;
  vehiculeType: string;
}): Promise<CourseAPI | null> {
  try {
    const response = await fetch('/api/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(courseData),
    });
    
    if (!response.ok) {
      throw new Error('Erreur lors de la création de la course');
    }
    
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erreur API création course:', error);
    return null;
  }
}

// API pour récupérer les courses d'un client
export async function fetchClientCourses(clientId: string): Promise<CourseAPI[]> {
  try {
    const response = await fetch(`/api/courses?clientId=${clientId}`);
    
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des courses');
    }
    
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Erreur API courses client:', error);
    return [];
  }
}
