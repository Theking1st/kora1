'use client';

import { useState, useEffect } from 'react';
import { Check, Car, MapPin, Star } from 'lucide-react';

interface PremiumConfirmationAnimationProps {
  isVisible: boolean;
  onComplete: () => void;
}

const PremiumConfirmationAnimation = ({ isVisible, onComplete }: PremiumConfirmationAnimationProps) => {
  const [stage, setStage] = useState<'searching' | 'found' | 'confirmed' | 'complete'>('searching');

  useEffect(() => {
    if (!isVisible) return;

    const timeline = [
      { stage: 'found', delay: 1500 },
      { stage: 'confirmed', delay: 3000 },
      { stage: 'complete', delay: 4500 }
    ];

    timeline.forEach(({ stage: animStage, delay }) => {
      setTimeout(() => setStage(animStage), delay);
    });

    setTimeout(() => onComplete(), 5000);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-50">
      <div className="relative">
        {/* Main animation container */}
        <div className="w-80 h-80 relative">
          {/* Background circles */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-64 h-64 bg-orange-500/10 rounded-full animate-pulse"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 bg-orange-500/20 rounded-full animate-pulse delay-75"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-orange-500/30 rounded-full animate-pulse delay-150"></div>
          </div>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {stage === 'searching' && (
              <div className="text-center">
                <div className="w-20 h-20 border-4 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="text-white text-lg font-semibold mb-2">Recherche en cours...</h3>
                <p className="text-white/60 text-sm">Nous trouvons le meilleur chauffeur pour vous</p>
              </div>
            )}

            {stage === 'found' && (
              <div className="text-center animate-fade-in">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
                  <Car className="w-10 h-10 text-green-400" />
                </div>
                <h3 className="text-white text-lg font-semibold mb-2">Chauffeur trouvé !</h3>
                <p className="text-white/60 text-sm">Koffi arrive dans 3 minutes</p>
              </div>
            )}

            {stage === 'confirmed' && (
              <div className="text-center animate-fade-in">
                <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
                  <Check className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-white text-lg font-semibold mb-2">Course confirmée !</h3>
                <p className="text-white/60 text-sm">Votre chauffeur est en route</p>
              </div>
            )}

            {stage === 'complete' && (
              <div className="text-center animate-fade-in">
                <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                  <Star className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-white text-lg font-semibold mb-2">Prêt à partir !</h3>
                <p className="text-white/60 text-sm">Bon voyage avec Kora</p>
              </div>
            )}
          </div>

          {/* Floating elements */}
          <div className="absolute top-10 left-10 animate-float">
            <MapPin className="w-6 h-6 text-orange-400/60" />
          </div>
          <div className="absolute top-20 right-10 animate-float-delay-1">
            <Car className="w-5 h-5 text-green-400/60" />
          </div>
          <div className="absolute bottom-20 left-10 animate-float-delay-2">
            <Star className="w-4 h-4 text-yellow-400/60" />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes scale-in {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes float-delay-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }

        @keyframes float-delay-2 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-float-delay-1 {
          animation: float-delay-1 3s ease-in-out infinite 0.5s;
        }

        .animate-float-delay-2 {
          animation: float-delay-2 3s ease-in-out infinite 1s;
        }

        .delay-75 {
          animation-delay: 75ms;
        }

        .delay-150 {
          animation-delay: 150ms;
        }
      `}</style>
    </div>
  );
};

export { PremiumConfirmationAnimation };
