'use client';

import { useState } from 'react';
import { Car, Users, Clock, MapPin, Phone, AlertTriangle } from 'lucide-react';
import { Button } from '../ui/Button';

interface ModernRidePanelProps {
  chauffeur: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
    note_moyenne: number;
    vehicule_plaque: string;
    vehicule_modele: string;
    temps_arrivee: number;
  };
  destination: string;
  onSOS: () => void;
  onCancel: () => void;
}

const ModernRidePanel = ({ chauffeur, destination, onSOS, onCancel }: ModernRidePanelProps) => {
  const [showSOSConfirm, setShowSOSConfirm] = useState(false);

  return (
    <div className="px-6 py-8">
      {/* Handle bar */}
      <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-8"></div>
      
      {/* Driver info */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">
            <span className="text-white text-xl font-light">
              {chauffeur.prenom?.[0]?.toUpperCase()}
            </span>
          </div>
          
          <div className="flex-1">
            <h3 className="text-white text-lg font-light mb-1">
              {chauffeur.prenom} {chauffeur.nom}
            </h3>
            <div className="flex items-center space-x-4 text-white/60 text-sm">
              <span>{chauffeur.vehicule_plaque}</span>
              <span>•</span>
              <span>{chauffeur.note_moyenne} ⭐</span>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-white/80 hover:text-white hover:bg-white/10"
          >
            <Phone className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Trip info */}
      <div className="mb-8">
        <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-2 h-2 bg-white rounded-full"></div>
            <span className="text-white/80 text-sm">Votre position</span>
          </div>
          
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span className="text-white text-sm">{destination}</span>
          </div>
          
          <div className="flex items-center space-x-2 text-white/60 text-sm">
            <Clock className="w-4 h-4" />
            <span>Arrivée dans {chauffeur.temps_arrivee} min</span>
          </div>
        </div>
      </div>

      {/* Vehicle info */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
          <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
            <Car className="w-5 h-5 text-white/60" />
          </div>
          <div>
            <p className="text-white text-sm font-light">{chauffeur.vehicule_modele}</p>
            <p className="text-white/60 text-xs">{chauffeur.vehicule_plaque}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          variant="ghost"
          size="lg"
          fullWidth
          onClick={onCancel}
          className="text-white/80 hover:text-white hover:bg-white/10 border border-white/20"
        >
          Annuler la course
        </Button>
        
        <Button
          variant="ghost"
          size="lg"
          fullWidth
          onClick={() => setShowSOSConfirm(true)}
          className="text-red-400 hover:text-red-300 hover:bg-red-400/10 border border-red-400/30"
        >
          <AlertTriangle className="w-4 h-4 mr-2" />
          SOS
        </Button>
      </div>

      {/* SOS Confirmation */}
      {showSOSConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-black/90 backdrop-blur-xl rounded-2xl p-6 border border-white/20 max-w-sm w-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              
              <h3 className="text-white text-lg font-light mb-2">
                Aide d'urgence
              </h3>
              
              <p className="text-white/60 text-sm mb-6">
                Contactez les services d'urgence ou le support Kora
              </p>
              
              <div className="space-y-3">
                <Button
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    onSOS();
                    setShowSOSConfirm(false);
                  }}
                >
                  Urgences (117)
                </Button>
                
                <Button
                  variant="ghost"
                  size="lg"
                  fullWidth
                  onClick={() => setShowSOSConfirm(false)}
                  className="text-white/60 hover:text-white"
                >
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export { ModernRidePanel };
