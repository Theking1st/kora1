'use client';

import { useState, useEffect } from 'react';
import { Car, Bell, Settings, Clock, Navigation, CheckCircle, XCircle, MapPin, TrendingUp, Star, Map } from 'lucide-react';
import dynamic from 'next/dynamic';
import { ChauffeurCourseTrackingPanel } from '../../../components/chauffeur/CourseTrackingPanel';

const MapContainer = dynamic(() => import('react-leaflet').then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((mod) => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((mod) => mod.Popup), { ssr: false });
const Polyline = dynamic(() => import('react-leaflet').then((mod) => mod.Polyline), { ssr: false });

// Import CSS pour Leaflet
import 'leaflet/dist/leaflet.css';

interface Course {
  id: string;
  client_nom?: string;
  client_prenom?: string;
  adresse_depart: string;
  adresse_arrivee: string;
  prix_final: number;
  statut: string;
  created_at: string;
  started_at?: string;
  ended_at?: string;
  note_client?: number;
}

export default function ChauffeurDashboard() {
  const [loading, setLoading] = useState(true);
  const [chauffeur, setChauffeur] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [coursesEnAttente, setCoursesEnAttente] = useState<any[]>([]);
  const [coursesAcceptees, setCoursesAcceptees] = useState<any[]>([]);
  const [coursesEnCours, setCoursesEnCours] = useState<any[]>([]);
  const [coursesTerminees, setCoursesTerminees] = useState<any[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [showTracking, setShowTracking] = useState(false);

  useEffect(() => {
    const checkChauffeurStatus = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/auth/login';
        return;
      }

      const response = await fetch('/api/chauffeur/status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (!data.success || !data.verified) {
        window.location.href = '/chauffeur/en-attente';
        return;
      }

      setChauffeur(data.chauffeur);
      await loadCourses();
      setLoading(false);
    };

    checkChauffeurStatus();
  }, []);

  // Initialiser la carte quand les composants sont prêts
  useEffect(() => {
    if ((coursesEnCours.length > 0 || coursesAcceptees.length > 0) && !mapReady) {
      setMapReady(true);
      
      // Initialiser la carte
      setTimeout(() => {
        if (typeof window !== 'undefined' && window.L) {
          const L = window.L;
          
          // Créer la carte
          const map = L.map('map').setView([4.0483, 9.7043], 13);
          
          // Ajouter la couche de tuiles
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
          }).addTo(map);
          
          // Ajouter les marqueurs pour les courses en cours
          const allActiveCourses = [...coursesEnCours, ...coursesAcceptees];
          
          allActiveCourses.forEach((course: any) => {
            if (course.depart_lat && course.depart_lng) {
              const marker = L.marker([course.depart_lat, course.depart_lng])
                .addTo(map)
                .bindPopup(`
                  <div class="p-2">
                    <h3 class="font-bold">Course en cours</h3>
                    <p><strong>Client:</strong> ${course.client?.nom} ${course.client?.prenom}</p>
                    <p><strong>Trajet:</strong> ${course.adresse_depart} → ${course.adresse_arrivee}</p>
                    <p><strong>Prix:</strong> ${course.prix_final} FCFA</p>
                  </div>
                `);
              
              // Ajouter un marqueur pour l'arrivée si disponible
              if (course.arrivee_lat && course.arrivee_lng) {
                L.marker([course.arrivee_lat, course.arrivee_lng])
                  .addTo(map)
                  .bindPopup(`
                    <div class="p-2">
                      <h3 class="font-bold text-green-600">Destination</h3>
                      <p><strong>Adresse:</strong> ${course.adresse_arrivee}</p>
                    </div>
                  `);
              }
              
              // Tracer l'itinéraire si les deux points sont disponibles
              if (course.depart_lat && course.depart_lng && course.arrivee_lat && course.arrivee_lng) {
                L.polyline([
                  [course.depart_lat, course.depart_lng],
                  [course.arrivee_lat, course.arrivee_lng]
                ], {
                  color: 'blue',
                  weight: 4,
                  opacity: 0.7,
                  dashArray: '10, 10'
                }).addTo(map);
              }
            }
          });
        }
      }, 1000);
    }
  }, [coursesEnCours, coursesAcceptees, mapReady]);

  const loadCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setCourses(data.courses);
        
        const enAttente = data.courses.filter((c: any) => c.statut === 'en_attente_acceptation' || c.statut === 'REQUESTED');
        const acceptees = data.courses.filter((c: any) => c.statut === 'acceptee' || c.statut === 'ACCEPTED');
        const enCours = data.courses.filter((c: any) => c.statut === 'en_cours' || c.statut === 'TRIP_STARTED');
        const terminees = data.courses.filter((c: any) => c.statut === 'terminee' || c.statut === 'TRIP_COMPLETED');
        
        setCoursesEnAttente(enAttente);
        setCoursesAcceptees(acceptees);
        setCoursesEnCours(enCours);
        setCoursesTerminees(terminees);

        // Vérifier s'il y a une course active pour le tracking
        const activeCourse = [...acceptees, ...enCours].find((c: any) => 
          c.statut === 'ACCEPTED' || c.statut === 'EN_ROUTE_PICKUP' || 
          c.statut === 'ARRIVED' || c.statut === 'TRIP_STARTED'
        );
        
        if (activeCourse) {
          setActiveCourseId(activeCourse.id);
          setShowTracking(true);
        }
      }
    } catch (error) {
      console.error('Erreur chargement courses:', error);
    }
  };

  const startCourseTracking = (courseId: string) => {
    setActiveCourseId(courseId);
    setShowTracking(true);
  };

  const stopCourseTracking = () => {
    setActiveCourseId(null);
    setShowTracking(false);
    loadCourses(); // Recharger les courses
  };

  const acceptCourse = async (courseId: string) => {
    try {
      console.log('🚗 === ACCEPTATION COURSE CHAUFFEUR ===');
      console.log('📋 Course ID:', courseId);
      
      const token = localStorage.getItem('token');
      console.log('🔑 Token présent:', !!token);
      
      const requestBody = { status: 'ACCEPTED' };
      console.log('📋 Corps de la requête:', requestBody);
      
      const response = await fetch(`/api/courses/${courseId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      console.log('📡 Status de la réponse:', response.status);
      console.log('📡 Status Text:', response.statusText);
      
      const result = await response.json();
      console.log('📋 Résultat de l\'API:', result);
      
      if (result.success) {
        console.log('✅ Course acceptée avec succès');
        loadCourses();
        startCourseTracking(courseId);
      } else {
        console.error('❌ Erreur acceptation course:', result.error);
        console.error('❌ Détails complets:', result);
      }
    } catch (error) {
      console.error('💥 Erreur acceptation course:', error);
    }
  };

  const supprimerAnciennesCourses = async () => {
    try {
      console.log('🗑️ === SUPPRESSION ANCIENNES COURSES ===');
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/supprimer-courses', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      console.log('📋 Réponse suppression:', data);
      
      if (data.success) {
        // Recharger les courses
        await loadCourses();
      }
    } catch (error) {
      console.error('Erreur suppression courses:', error);
    }
  };

  const genererNouvelleCourse = async () => {
    try {
      console.log('🚗 === GÉNÉRATION NOUVELLE COURSE ===');
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/generate-course', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      console.log('📋 Réponse génération:', data);
      
      if (data.success) {
        // Recharger les courses pour voir la nouvelle course
        await loadCourses();
      }
    } catch (error) {
      console.error('Erreur génération course:', error);
    }
  };

  const demarrerCourse = async (courseId: string) => {
    try {
      console.log('🚀 === DÉMARRAGE COURSE ===');
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/courses/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });

      const data = await response.json();
      console.log('📋 Réponse démarrage:', data);
      
      if (data.success) {
        // Recharger les courses
        await loadCourses();
      }
    } catch (error) {
      console.error('Erreur démarrage course:', error);
    }
  };

  const accepterCourse = async (courseId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/courses/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });

      const data = await response.json();
      if (data.success) {
        await loadCourses();
      }
    } catch (error) {
      console.error('Erreur acceptation course:', error);
    }
  };

  const refuserCourse = async (courseId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/courses/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      });

      const data = await response.json();
      if (data.success) {
        await loadCourses();
      }
    } catch (error) {
      console.error('Erreur refus course:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Car className="w-8 h-8 text-yellow-400" />
              <div>
                <h1 className="text-xl font-bold text-white">KoraGo Chauffeur</h1>
                <p className="text-sm text-gray-400">
                  {chauffeur?.nom} {chauffeur?.prenom}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-white hover:bg-white/10 rounded-lg transition-colors">
                <Bell className="w-6 h-6" />
              </button>
              <button className="p-2 text-white hover:bg-white/10 rounded-lg transition-colors">
                <Settings className="w-6 h-6" />
              </button>
              <button
                onClick={genererNouvelleCourse}
                className="p-2 bg-green-500 text-white hover:bg-green-600 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Navigation className="w-4 h-4" />
                <span>Nouvelle course</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Courses en attente */}
        {coursesEnAttente.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <Clock className="w-6 h-6 text-yellow-400" />
              <span>Courses en attente ({coursesEnAttente.length})</span>
            </h2>
            <div className="space-y-4">
              {coursesEnAttente.map((course: any) => (
                <div key={course.id} className="bg-black/20 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">
                        {course.client?.nom} {course.client?.prenom}
                      </p>
                      <p className="text-gray-300 text-sm">{course.adresse_depart} → {course.adresse_arrivee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">{course.prix_final} FCFA</p>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => refuserCourse(course.id)}
                      className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Refuser
                    </button>
                    <button
                      onClick={() => acceptCourse(course.id)}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accepter et démarrer tracking
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Courses acceptées */}
        {coursesAcceptees.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <span>Courses acceptées ({coursesAcceptees.length})</span>
            </h2>
            <div className="space-y-4">
              {coursesAcceptees.map((course: any) => (
                <div key={course.id} className="bg-black/20 rounded-xl p-4 border border-green-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">
                        {course.client?.nom} {course.client?.prenom}
                      </p>
                      <p className="text-gray-300 text-sm">{course.adresse_depart} → {course.adresse_arrivee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">{course.prix_final} FCFA</p>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => demarrerCourse(course.id)}
                      className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600"
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      Démarrer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Courses en cours */}
        {coursesEnCours.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <Navigation className="w-6 h-6 text-blue-400" />
              <span>Courses en cours ({coursesEnCours.length})</span>
            </h2>
            <div className="space-y-4">
              {coursesEnCours.map((course: any) => (
                <div key={course.id} className="bg-black/20 rounded-xl p-4 border border-blue-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">
                        {course.client?.nom} {course.client?.prenom}
                      </p>
                      <p className="text-gray-300 text-sm">{course.adresse_depart} → {course.adresse_arrivee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-blue-400 font-bold">{course.prix_final} FCFA</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-300">
                    <MapPin className="w-4 h-4" />
                    <span>Démarrée: {new Date(course.started_at).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Courses terminées */}
        {coursesTerminees.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <span>Courses terminées ({coursesTerminees.length})</span>
            </h2>
            <div className="space-y-4">
              {coursesTerminees.map((course: any) => (
                <div key={course.id} className="bg-black/20 rounded-xl p-4 border border-green-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">
                        {course.client?.nom} {course.client?.prenom}
                      </p>
                      <p className="text-gray-300 text-sm">{course.adresse_depart} → {course.adresse_arrivee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">{course.prix_final} FCFA</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-300">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-400" />
                      <span>Terminée: {new Date(course.ended_at).toLocaleString()}</span>
                    </div>
                    {course.note_client && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span>Note: {course.note_client}/5</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions rapides */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <Navigation className="w-6 h-6 text-green-400" />
            <span>Actions rapides</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={genererNouvelleCourse}
              className="bg-green-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center space-x-2"
            >
              <Navigation className="w-5 h-5" />
              <span>Générer Course</span>
            </button>
            
            <button
              onClick={supprimerAnciennesCourses}
              className="bg-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-600 transition-colors flex items-center justify-center space-x-2"
            >
              <XCircle className="w-5 h-5" />
              <span>Supprimer anciennes</span>
            </button>
            
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
            >
              <Clock className="w-5 h-5" />
              <span>Rafraîchir</span>
            </button>
          </div>
        </div>

        {/* Carte et suivi en temps réel */}
        {showTracking && activeCourseId ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <Map className="w-6 h-6 text-blue-400" />
                <span>Suivi GPS en temps réel</span>
              </h2>
              <button
                onClick={stopCourseTracking}
                className="bg-red-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                Arrêter le suivi
              </button>
            </div>
            <div className="h-96 w-full rounded-lg overflow-hidden">
              <ChauffeurCourseTrackingPanel
                courseId={activeCourseId}
                onCourseComplete={stopCourseTracking}
                onCourseCancel={stopCourseTracking}
              />
            </div>
          </div>
        ) : (
          (coursesEnCours.length > 0 || coursesAcceptees.length > 0) && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                <Map className="w-6 h-6 text-blue-400" />
                <span>Suivi en temps réel</span>
              </h2>
              <div className="bg-black/20 rounded-xl p-4 border border-blue-500/30">
                <div id="map" className="h-96 w-full rounded-lg overflow-hidden"></div>
              </div>
            </div>
          )
        )}

        {/* Aucune course */}
        {courses.length === 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <div className="text-center">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">Aucune course</h2>
              <p className="text-gray-300">
                Vous n'avez aucune course pour le moment. Restez disponible pour recevoir des notifications de nouvelles courses.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
