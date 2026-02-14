'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, History, MapPin, Calendar, Clock, DollarSign, Star, Car } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

interface Course {
  id: string;
  date: string;
  heure_depart: string;
  adresse_depart: string;
  adresse_arrivee: string;
  chauffeur_nom: string;
  chauffeur_prenom: string;
  vehicule_type: string;
  prix: number;
  statut: 'terminee' | 'annulee' | 'en_cours';
  note?: number;
  duree?: string;
  distance?: string;
}

export default function ClientHistory() {
  const router = useRouter();
  const { theme } = useTheme();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'toutes' | 'terminees' | 'annulees'>('toutes');

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const userData = localStorage.getItem('userData');
        if (!userData) {
          router.push('/auth/login/client');
          return;
        }

        const user = JSON.parse(userData);
        
        // Charger l'historique des courses
        const response = await fetch(`/api/client/courses?userId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setCourses(data.courses || []);
        }
      } catch (error) {
        console.error('Erreur chargement courses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, [router]);

  const filteredCourses = courses.filter(course => {
    if (filter === 'toutes') return true;
    if (filter === 'terminees') return course.statut === 'terminee';
    if (filter === 'annulees') return course.statut === 'annulee';
    return true;
  });

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case 'terminee':
        return theme === 'dark' ? 'text-green-400 bg-green-400/20' : 'text-green-600 bg-green-100';
      case 'annulee':
        return theme === 'dark' ? 'text-red-400 bg-red-400/20' : 'text-red-600 bg-red-100';
      case 'en_cours':
        return theme === 'dark' ? 'text-amber-400 bg-amber-400/20' : 'text-amber-600 bg-amber-100';
      default:
        return theme === 'dark' ? 'text-gray-400 bg-gray-400/20' : 'text-gray-600 bg-gray-100';
    }
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'taxi':
        return '🚕';
      case 'moto':
        return '🏍️';
      case 'covoiturage':
        return '🚗';
      default:
        return '🚕';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-lg border-b ${
        theme === 'dark' ? 'bg-black/90 border-gray-800' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className={`p-3 rounded-xl transition-all hover:scale-105 ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r ${
                theme === 'dark' 
                  ? 'from-amber-400 to-orange-400 bg-clip-text text-transparent' 
                  : 'from-amber-600 to-orange-600 bg-clip-text text-transparent'
              }`}>
                Historique des courses
              </h1>
              <p className={`text-sm mt-1 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Voir toutes vos courses passées
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex space-x-2">
          {[
            { value: 'toutes', label: 'Toutes' },
            { value: 'terminees', label: 'Terminées' },
            { value: 'annulees', label: 'Annulées' }
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === item.value
                  ? 'bg-amber-500 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des courses */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {filteredCourses.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-900/50 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <History className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-lg font-medium mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Aucune course trouvée
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              {filter === 'toutes' 
                ? "Vous n'avez pas encore effectué de course"
                : `Aucune course ${filter === 'terminees' ? 'terminée' : 'annulée'}`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className={`rounded-2xl border p-6 transition-all hover:shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-900/90 border-gray-800 hover:bg-gray-900' 
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                {/* Header de la course */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
                    }`}>
                      {getVehicleIcon(course.vehicule_type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className={`font-semibold ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {course.vehicule_type === 'taxi' ? 'Taxi' : 
                           course.vehicule_type === 'moto' ? 'Moto' : 'Covoiturage'}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(course.statut)}`}>
                          {course.statut === 'terminee' ? 'Terminée' :
                           course.statut === 'annulee' ? 'Annulée' : 'En cours'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className={`flex items-center ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(course.date).toLocaleDateString('fr-FR')}
                        </div>
                        <div className={`flex items-center ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          <Clock className="w-4 h-4 mr-1" />
                          {course.heure_depart}
                        </div>
                        {course.duree && (
                          <div className={`flex items-center ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            <Clock className="w-4 h-4 mr-1" />
                            {course.duree}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${
                      theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                    }`}>
                      {course.prix.toLocaleString('fr-FR')} FCFA
                    </div>
                    {course.note && (
                      <div className="flex items-center mt-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className={`text-sm ml-1 ${
                          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          {course.note}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Trajet */}
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      theme === 'dark' ? 'bg-green-400' : 'bg-green-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Départ
                      </p>
                      <p className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {course.adresse_depart}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      theme === 'dark' ? 'bg-red-400' : 'bg-red-500'
                    }`}></div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Arrivée
                      </p>
                      <p className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {course.adresse_arrivee}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Chauffeur */}
                {course.statut === 'terminee' && (
                  <div className={`mt-4 pt-4 border-t ${
                    theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
                        }`}>
                          <span className={`text-sm font-medium ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {course.chauffeur_prenom?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {course.chauffeur_prenom} {course.chauffeur_nom}
                          </p>
                          <p className={`text-xs ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            Chauffeur KoraGo
                          </p>
                        </div>
                      </div>
                      
                      {!course.note && (
                        <Button
                          size="sm"
                          className="px-3 py-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
                        >
                          Noter
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
