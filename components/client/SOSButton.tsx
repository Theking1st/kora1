'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Phone, Shield, MapPin, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { useTheme } from '../../hooks/useTheme';

interface SOSButtonProps {
  onSOSActivated: (type: 'emergency' | 'police' | 'support') => void;
  chauffeur?: {
    nom: string;
    prenom: string;
    telephone: string;
    vehicule_plaque: string;
  };
  userPosition?: {
    lat: number;
    lng: number;
    adresse: string;
  };
}

const SOSButton = ({ onSOSActivated, chauffeur, userPosition }: SOSButtonProps) => {
  const { theme } = useTheme();
  const [isPressed, setIsPressed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showOptions, setShowOptions] = useState(false);
  const [emergencyNumber, setEmergencyNumber] = useState('');

  useEffect(() => {
    // Charger le numéro d'urgence depuis localStorage
    const savedNumber = localStorage.getItem('emergencyNumber');
    if (savedNumber) {
      setEmergencyNumber(savedNumber);
    }
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isPressed) {
      setIsPressed(false);
      setShowOptions(true);
    }
  }, [countdown, isPressed]);

  const handleSOSPress = () => {
    if (!isPressed) {
      setIsPressed(true);
      setCountdown(3); // 3 secondes pour confirmer
    } else {
      setIsPressed(false);
      setCountdown(0);
    }
  };

  const handleEmergencyCall = () => {
    // Appeler le numéro d'urgence configuré
    if (emergencyNumber) {
      window.location.href = `tel:${emergencyNumber}`;
    }
    onSOSActivated('emergency');
    setShowOptions(false);
  };

  const handlePoliceCall = () => {
    onSOSActivated('police');
    setShowOptions(false);
  };

  const handleSupportCall = () => {
    onSOSActivated('support');
    setShowOptions(false);
  };

  return (
    <>
      {/* SOS Button principal */}
      <div className="fixed bottom-6 right-6 z-30">
        <Button
          variant={isPressed ? "danger" : "danger"}
          size="xl"
          onClick={handleSOSPress}
          className={`
            w-16 h-16 rounded-full shadow-2xl transform transition-all duration-200
            ${isPressed 
              ? 'scale-110 animate-pulse bg-red-600 hover:bg-red-700' 
              : 'hover:scale-105 bg-red-500 hover:bg-red-600'
            }
          `}
        >
          {isPressed ? (
            <div className="text-white font-bold text-lg">{countdown}</div>
          ) : (
            <AlertTriangle className="w-6 h-6 text-white" />
          )}
        </Button>
        
        {/* Label */}
        {!isPressed && (
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
            <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
              SOS
            </div>
          </div>
        )}
      </div>

      {/* Options d'urgence */}
      {showOptions && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card variant="glass" className="w-full max-w-md border-red-500/30">
            <CardContent className="p-6">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Que s'est-il passé ?
                </h3>
                <p className="text-gray-300 text-sm">
                  Choisissez le type d'assistance dont vous avez besoin
                </p>
              </div>

              {/* Info course */}
              {chauffeur && (
                <div className="bg-white/5 rounded-xl p-4 mb-6">
                  <p className="text-gray-400 text-xs mb-2">Course en cours</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">
                        {chauffeur.prenom} {chauffeur.nom}
                      </p>
                      <p className="text-gray-400 text-sm">{chauffeur.vehicule_plaque}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleEmergencyCall}
                      className="text-green-400 hover:bg-green-400/20"
                    >
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Position */}
              {userPosition && (
                <div className="bg-white/5 rounded-xl p-3 mb-6">
                  <div className="flex items-center space-x-2 text-gray-300 text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>{userPosition.adresse}</span>
                  </div>
                </div>
              )}

              {/* Options d'urgence */}
              <div className="space-y-3">
                <Button
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={handleEmergencyCall}
                  icon={<Phone className="w-5 h-5" />}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {emergencyNumber ? `Appeler ${emergencyNumber}` : 'Appeler les urgences (117)'}
                </Button>
                
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={handlePoliceCall}
                  icon={<Shield className="w-5 h-5" />}
                >
                  Contacter la police (111)
                </Button>
                
                <Button
                  variant="ghost"
                  size="lg"
                  fullWidth
                  onClick={handleSupportCall}
                  icon={<Phone className="w-5 h-5" />}
                  className="text-white hover:bg-white/10"
                >
                  Support Kora (+237 69 59 61 093)
                </Button>
              </div>

              {/* Annuler */}
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => setShowOptions(false)}
                className="text-gray-400 hover:text-white mt-4"
              >
                <X className="w-4 h-4 mr-2 inline" />
                Annuler
              </Button>

              {/* Message de sécurité */}
              <div className="flex items-center justify-center space-x-2 mt-6 text-xs text-gray-400">
                <Shield className="w-3 h-3" />
                <span>Votre sécurité est notre priorité</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export { SOSButton };
