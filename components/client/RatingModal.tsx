'use client';

import { useState } from 'react';
import { Star, X, MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  chauffeur: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
    note_moyenne: number;
    vehicule_plaque: string;
  };
  loading?: boolean;
}

const RatingModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  chauffeur, 
  loading = false 
}: RatingModalProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState('');
  const [quickFeedback, setQuickFeedback] = useState<'positive' | 'negative' | null>(null);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (rating === 0) return;
    
    const fullComment = quickFeedback === 'positive' 
      ? 'Excellent service !' 
      : quickFeedback === 'negative' 
      ? comment 
      : comment;

    onSubmit(rating, fullComment);
  };

  const quickFeedbackOptions = [
    { type: 'positive' as const, label: 'Excellent', icon: <ThumbsUp className="w-4 h-4" /> },
    { type: 'negative' as const, label: 'À améliorer', icon: <ThumbsDown className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card variant="glass" className="w-full max-w-md border-amber-500/30">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Noter votre course</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Chauffeur info */}
          <div className="flex items-center space-x-4 mb-6 p-4 bg-white/5 rounded-xl">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
              <span className="text-black font-bold text-lg">
                {chauffeur.prenom?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-white font-medium">
                {chauffeur.prenom} {chauffeur.nom}
              </p>
              <p className="text-gray-400 text-sm">{chauffeur.vehicule_plaque}</p>
              <div className="flex items-center space-x-1 mt-1">
                <Star className="w-3 h-3 text-amber-400 fill-current" />
                <span className="text-amber-300 text-xs">{chauffeur.note_moyenne}</span>
              </div>
            </div>
          </div>

          {/* Rating stars */}
          <div className="mb-6">
            <p className="text-gray-300 text-sm mb-3">Notez votre expérience</p>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  className="transition-all duration-200 transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 ${
                      star <= (hoveredStar || rating)
                        ? 'text-amber-400 fill-current'
                        : 'text-gray-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-center text-amber-300 font-medium mt-2">
                {rating === 5 && 'Excellent !'}
                {rating === 4 && 'Très bien'}
                {rating === 3 && 'Correct'}
                {rating === 2 && 'Décevant'}
                {rating === 1 && 'Très décevant'}
              </p>
            )}
          </div>

          {/* Quick feedback */}
          <div className="mb-6">
            <p className="text-gray-300 text-sm mb-3">Feedback rapide</p>
            <div className="grid grid-cols-2 gap-3">
              {quickFeedbackOptions.map((option) => (
                <button
                  key={option.type}
                  onClick={() => setQuickFeedback(option.type)}
                  className={`p-3 rounded-xl border transition-all ${
                    quickFeedback === option.type
                      ? 'border-amber-400 bg-amber-400/20'
                      : 'border-gray-600 bg-white/5 hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2 text-amber-300">
                    {option.icon}
                    <span className="text-sm font-medium">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          {(quickFeedback === 'negative' || !quickFeedback) && (
            <div className="mb-6">
              <p className="text-gray-300 text-sm mb-3">
                {quickFeedback === 'negative' ? 'Que pouvons-nous améliorer ?' : 'Commentaire (optionnel)'}
              </p>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={quickFeedback === 'negative' 
                  ? 'Décrivez votre expérience...' 
                  : 'Partagez votre avis...'
                }
                className="w-full p-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent resize-none"
                rows={3}
              />
            </div>
          )}

          {/* Submit button */}
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSubmit}
            disabled={rating === 0 || loading}
            loading={loading}
            className="shadow-lg"
          >
            {rating === 0 ? 'Veuillez noter la course' : 'Envoyer mon avis'}
          </Button>

          {/* Trust message */}
          <div className="flex items-center justify-center space-x-2 mt-4 text-xs text-gray-400">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Votre avis aide à améliorer le service</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { RatingModal };
