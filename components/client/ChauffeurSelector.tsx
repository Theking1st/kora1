'use client';

import { useState } from 'react';
import { Star, MapPin, Clock, Car, Phone, CheckCircle } from 'lucide-react';
import { ChauffeurProche, VehicleType } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface ChauffeurSelectorProps {
  chauffeurs: ChauffeurProche[];
  selectedChauffeur: ChauffeurProche | null;
  onChauffeurSelect: (chauffeur: ChauffeurProche) => void;
  onConfirm: () => void;
  loading: boolean;
}

const ChauffeurSelector = ({ 
  chauffeurs, 
  selectedChauffeur, 
  onChauffeurSelect, 
  onConfirm, 
  loading 
}: ChauffeurSelectorProps) => {
  const { theme } = useTheme();
  const [showAllAvis, setShowAllAvis] = useState<string | null>(null);

  const getVehicleIcon = (type: VehicleType) => {
    switch (type) {
      case 'taxi': return <Car className="w-4 h-4" />;
      case 'express': return <Car className="w-4 h-4" />;
      case 'share': return <Car className="w-4 h-4" />;
      case 'moto': return <Car className="w-4 h-4" />;
      case 'moto_share': return <Car className="w-4 h-4" />;
      default: return <Car className="w-4 h-4" />;
    }
  };

  const getVehicleColor = (type: VehicleType) => {
    switch (type) {
      case 'taxi': return 'text-amber-500';
      case 'express': return 'text-blue-500';
      case 'share': return 'text-green-500';
      case 'moto': return 'text-purple-500';
      case 'moto_share': return 'text-pink-500';
      default: return 'text-gray-500';
    }
  };

  const renderStars = (note: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(note) 
            ? 'text-yellow-400 fill-current' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const mockAvis = [
    { note: 5, commentaire: "Excellent chauffeur, très ponctuel et professionnel", date: new Date('2024-01-15') },
    { note: 4, commentaire: "Bonne course, voiture propre et conduite sécurisée", date: new Date('2024-01-10') },
    { note: 5, commentaire: "Service impeccable, je recommande vivement", date: new Date('2024-01-05') },
    { note: 4, commentaire: "Trajet agréable, chauffeur sympathique", date: new Date('2023-12-28') },
    { note: 5, commentaire: "Parfait pour les courses d'affaires", date: new Date('2023-12-20') }
  ];

  if (chauffeurs.length === 0) {
    return (
      <Card className={
        theme === 'dark' 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }>
        <CardContent className="p-8 text-center">
          <div className={`w-16 h-16 rounded-full mx-auto mb-4 ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
          }`}>
            <Car className={`w-8 h-8 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`} />
          </div>
          <h3 className={`text-lg font-semibold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Aucun chauffeur disponible
          </h3>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>
            Réessayez dans quelques instants ou modifiez votre destination
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className={`text-lg font-semibold ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Chauffeurs disponibles ({chauffeurs.length})
        </h3>
        <p className={`text-sm ${
          theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
        }`}>
          Choisissez votre chauffeur pour plus de sécurité
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {chauffeurs.map((chauffeur) => (
          <Card
            key={chauffeur.id}
            className={`cursor-pointer transition-all hover:scale-102 ${
              selectedChauffeur?.id === chauffeur.id 
                ? 'ring-2 ring-green-500 border-green-500' 
                : ''
            } ${
              theme === 'dark' 
                ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' 
                : 'bg-white border-gray-200 hover:bg-gray-50'
            }`}
            onClick={() => onChauffeurSelect(chauffeur)}
          >
            <CardContent className="p-4">
              {/* Header du chauffeur */}
              <div className="flex items-center space-x-3 mb-4">
                <div className={`w-12 h-12 rounded-full overflow-hidden ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                }`}>
                  {chauffeur.photo_profil_url ? (
                    <img
                      src={chauffeur.photo_profil_url}
                      alt={`${chauffeur.prenom} ${chauffeur.nom}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {chauffeur.prenom[0]}
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className={`font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {chauffeur.prenom} {chauffeur.nom}
                    </h4>
                    {selectedChauffeur?.id === chauffeur.id && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      {renderStars(chauffeur.note_moyenne)}
                      <span className={`ml-1 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {chauffeur.note_moyenne}
                      </span>
                    </div>
                    <span className={
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }>
                      {chauffeur.nombre_courses} courses
                    </span>
                  </div>
                </div>
              </div>

              {/* Infos véhicule et temps */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className={getVehicleColor(chauffeur.vehicule_type)}>
                    {getVehicleIcon(chauffeur.vehicule_type)}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {chauffeur.vehicule_plaque}
                    </p>
                    <p className={`text-xs ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {chauffeur.vehicule_modele || 'Véhicule confortable'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1 text-sm">
                  <Clock className={`w-4 h-4 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                  <span className={
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }>
                    {chauffeur.temps_arrivee} min
                  </span>
                </div>
              </div>

              {/* Avis récents */}
              <div className={`border-t ${
                theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              } pt-3`}>
                <div className="flex items-center justify-between mb-2">
                  <p className={`text-sm font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Avis récents
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllAvis(showAllAvis === chauffeur.id ? null : chauffeur.id);
                    }}
                    className={`text-xs ${
                      theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                    }`}
                  >
                    {showAllAvis === chauffeur.id ? 'Voir moins' : 'Voir tous'}
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(showAllAvis === chauffeur.id ? mockAvis : mockAvis.slice(0, 2)).map((avis, index) => (
                    <div key={index} className={`text-xs p-2 rounded ${
                      theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-1 mb-1">
                        {renderStars(avis.note)}
                      </div>
                      <p className={
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                      }>
                        {avis.commentaire}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedChauffeur && (
        <Card className={
          theme === 'dark' 
            ? 'bg-gradient-to-r from-green-900/20 to-emerald-900/20 border-green-700' 
            : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
        }>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium mb-1 ${
                  theme === 'dark' ? 'text-green-400' : 'text-green-700'
                }`}>
                  Chauffeur sélectionné
                </p>
                <p className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {selectedChauffeur.prenom} {selectedChauffeur.nom}
                </p>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Arrivée dans {selectedChauffeur.temps_arrivee} minutes
                </p>
              </div>
              
              <Button
                onClick={onConfirm}
                disabled={loading}
                loading={loading}
                className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white"
              >
                Confirmer la course
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { ChauffeurSelector };
