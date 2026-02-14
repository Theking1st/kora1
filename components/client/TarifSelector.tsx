'use client';

import { useState } from 'react';
import { Car, Zap, Users, Bike } from 'lucide-react';
import { TarifOption, VehicleType } from '../../types';
import { useTheme } from '../../hooks/useTheme';
import { Card, CardContent } from '../ui/Card';

interface TarifSelectorProps {
  selectedTarif: VehicleType;
  onTarifChange: (tarif: VehicleType) => void;
  prixEstime: number;
  onPrixEstimeChange: (prix: number) => void;
}

const TarifSelector = ({ 
  selectedTarif, 
  onTarifChange, 
  prixEstime, 
  onPrixEstimeChange 
}: TarifSelectorProps) => {
  const { theme } = useTheme();

  const tarifs: TarifOption[] = [
    {
      type: 'taxi',
      nom: 'KoraGo Taxi',
      description: 'Course confortable et sécurisée',
      prix_km: 200,
      prix_min: 500,
      temps_moyen: '10-15 min',
      icon: 'car',
      couleur: 'amber',
      disponible: true
    },
    {
      type: 'express',
      nom: 'KoraGo Express',
      description: 'Course rapide et directe',
      prix_km: 250,
      prix_min: 600,
      temps_moyen: '8-12 min',
      icon: 'zap',
      couleur: 'blue',
      disponible: true
    },
    {
      type: 'share',
      nom: 'KoraGo Share',
      description: 'Course partagée économique',
      prix_km: 120,
      prix_min: 300,
      temps_moyen: '15-20 min',
      icon: 'users',
      couleur: 'green',
      disponible: true
    },
    {
      type: 'moto',
      nom: 'KoraGo Moto',
      description: 'Course rapide en deux-roues',
      prix_km: 150,
      prix_min: 400,
      temps_moyen: '5-10 min',
      icon: 'bike',
      couleur: 'purple',
      disponible: true
    },
    {
      type: 'moto_share',
      nom: 'KoraGo MotoShare',
      description: 'Moto partagée ultra-économique',
      prix_km: 100,
      prix_min: 250,
      temps_moyen: '10-15 min',
      icon: 'bike2',
      couleur: 'pink',
      disponible: true
    }
  ];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'car': return <Car className="w-6 h-6" />;
      case 'zap': return <Zap className="w-6 h-6" />;
      case 'users': return <Users className="w-6 h-6" />;
      case 'bike': return <Bike className="w-6 h-6" />;
      case 'bike2': return <Bike className="w-6 h-6" />;
      default: return <Car className="w-6 h-6" />;
    }
  };

  const getCouleurClasses = (couleur: string, isSelected: boolean) => {
    const colors = {
      amber: isSelected 
        ? 'bg-amber-500 text-white border-amber-500' 
        : 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200',
      blue: isSelected 
        ? 'bg-blue-500 text-white border-blue-500' 
        : 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
      green: isSelected 
        ? 'bg-green-500 text-white border-green-500' 
        : 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200',
      purple: isSelected 
        ? 'bg-purple-500 text-white border-purple-500' 
        : 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200',
      pink: isSelected 
        ? 'bg-pink-500 text-white border-pink-500' 
        : 'bg-pink-100 text-pink-700 border-pink-200 hover:bg-pink-200'
    };
    return colors[couleur as keyof typeof colors] || colors.amber;
  };

  return (
    <div className="space-y-4">
      <h3 className={`text-lg font-semibold ${
        theme === 'dark' ? 'text-white' : 'text-gray-900'
      }`}>
        Choisissez votre tarif
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tarifs.map((tarif) => (
          <div
            key={tarif.type}
            onClick={() => {
              onTarifChange(tarif.type);
              const prixCalcule = tarif.prix_min + (tarif.prix_km * 5);
              onPrixEstimeChange(prixCalcule);
            }}
            className={`relative cursor-pointer rounded-xl border-2 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
              selectedTarif === tarif.type 
                ? 'border-blue-500 shadow-lg shadow-blue-500/20' 
                : 'border-gray-200 hover:border-gray-300'
            } ${
              theme === 'dark' 
                ? 'bg-gray-800/90 border-gray-700 hover:bg-gray-750' 
                : 'bg-white border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className={`p-2 rounded-lg ${
                  selectedTarif === tarif.type
                    ? getCouleurClasses(tarif.couleur, true)
                    : getCouleurClasses(tarif.couleur, false)
                }`}>
                  {getIcon(tarif.icon)}
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold text-sm ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {tarif.nom}
                  </h4>
                  <p className={`text-xs ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {tarif.description}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className={`font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {tarif.prix_km} FCFA/km
                  </span>
                  <span className={`ml-1 ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    min {tarif.prix_min} FCFA
                  </span>
                </div>
                <div className={`text-xs ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {tarif.temps_moyen}
                </div>
              </div>
              
              {selectedTarif === tarif.type && (
                <div className="absolute top-2 right-2">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {prixEstime > 0 && (
        <Card className={
          theme === 'dark' 
            ? 'bg-gradient-to-r from-amber-900/20 to-orange-900/20 border-amber-700' 
            : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200'
        }>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Prix estimé
                </p>
                <p className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {prixEstime.toLocaleString()} FCFA
                </p>
              </div>
              <div className={`text-right text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                <p>Prix approximatif</p>
                <p>Peut varier selon le trafic</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { TarifSelector };
