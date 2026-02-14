'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, MessageSquare, Calendar, Filter } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

interface Review {
  id: string;
  course_id: string;
  chauffeur_nom: string;
  chauffeur_prenom: string;
  note: number;
  commentaire: string;
  date_course: string;
  vehicule_type: string;
  adresse_depart: string;
  adresse_arrivee: string;
}

export default function ClientReviews() {
  const router = useRouter();
  const { theme } = useTheme();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'toutes' | '5' | '4' | '3' | '2' | '1'>('toutes');

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const userData = localStorage.getItem('userData');
        if (!userData) {
          router.push('/auth/login/client');
          return;
        }

        const user = JSON.parse(userData);
        
        // Charger les avis
        const response = await fetch(`/api/client/reviews?userId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setReviews(data.reviews || []);
        }
      } catch (error) {
        console.error('Erreur chargement avis:', error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, [router]);

  const filteredReviews = reviews.filter(review => {
    if (filter === 'toutes') return true;
    return review.note === parseInt(filter);
  });

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.note, 0) / reviews.length).toFixed(1)
    : '0';

  const ratingCounts = {
    5: reviews.filter(r => r.note === 5).length,
    4: reviews.filter(r => r.note === 4).length,
    3: reviews.filter(r => r.note === 3).length,
    2: reviews.filter(r => r.note === 2).length,
    1: reviews.filter(r => r.note === 1).length,
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? 'text-yellow-500 fill-current'
                : theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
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
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className={`p-2 rounded-lg ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Mes avis
              </h1>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Voir et gérer vos notations
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className={`rounded-2xl border p-6 ${
          theme === 'dark' 
            ? 'bg-gray-900/90 border-gray-800' 
            : 'bg-white border-gray-200'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Note moyenne */}
            <div className="text-center">
              <div className={`text-5xl font-bold mb-2 ${
                theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
              }`}>
                {averageRating}
              </div>
              <div className="flex justify-center mb-2">
                {renderStars(Math.round(parseFloat(averageRating)))}
              </div>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Note moyenne sur {reviews.length} avis
              </p>
            </div>

            {/* Répartition des notes */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 w-16">
                    <span className={`text-sm ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {rating}
                    </span>
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  </div>
                  <div className={`flex-1 h-2 rounded-full ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <div
                      className="h-full rounded-full bg-yellow-500"
                      style={{
                        width: `${reviews.length > 0 ? (ratingCounts[rating as keyof typeof ratingCounts] / reviews.length) * 100 : 0}%`
                      }}
                    />
                  </div>
                  <span className={`text-sm w-8 text-right ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {ratingCounts[rating as keyof typeof ratingCounts]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center space-x-4">
          <Filter className={`w-4 h-4 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`} />
          <div className="flex space-x-2">
            {[
              { value: 'toutes', label: 'Toutes' },
              { value: '5', label: '5⭐' },
              { value: '4', label: '4⭐' },
              { value: '3', label: '3⭐' },
              { value: '2', label: '2⭐' },
              { value: '1', label: '1⭐' }
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value as any)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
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
      </div>

      {/* Liste des avis */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {filteredReviews.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-900/50 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <MessageSquare className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-lg font-medium mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Aucun avis trouvé
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              {filter === 'toutes' 
                ? "Vous n'avez pas encore donné d'avis"
                : `Aucun avis avec ${filter} étoile${filter !== '1' ? 's' : ''}`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <div
                key={review.id}
                className={`rounded-2xl border p-6 transition-all hover:shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-900/90 border-gray-800 hover:bg-gray-900' 
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
                    }`}>
                      {getVehicleIcon(review.vehicule_type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className={`font-semibold ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {review.chauffeur_prenom} {review.chauffeur_nom}
                        </h3>
                        <div className="flex items-center">
                          {renderStars(review.note)}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className={`flex items-center ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(review.date_course).toLocaleDateString('fr-FR')}
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {review.vehicule_type === 'taxi' ? 'Taxi' : 
                           review.vehicule_type === 'moto' ? 'Moto' : 'Covoiturage'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trajet */}
                <div className={`mb-4 p-3 rounded-lg ${
                  theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between text-sm">
                    <div className={`flex items-center ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      <div className={`w-2 h-2 rounded-full bg-green-500 mr-2`}></div>
                      <span className="truncate max-w-[200px]">{review.adresse_depart}</span>
                    </div>
                    <div className={`flex items-center ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      →
                    </div>
                    <div className={`flex items-center ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      <div className={`w-2 h-2 rounded-full bg-red-500 mr-2`}></div>
                      <span className="truncate max-w-[200px]">{review.adresse_arrivee}</span>
                    </div>
                  </div>
                </div>

                {/* Commentaire */}
                {review.commentaire && (
                  <div className={`p-3 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                  }`}>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {review.commentaire}
                    </p>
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
