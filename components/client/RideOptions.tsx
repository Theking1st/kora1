'use client';

import { Users, Clock, Tag, Percent } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';

interface RideOptionsProps {
  covoiturage: boolean;
  onCovoiturageChange: (value: boolean) => void;
  scheduled: boolean;
  onScheduledChange: (value: boolean) => void;
  discount?: number;
}

const RideOptions = ({ 
  covoiturage, 
  onCovoiturageChange, 
  scheduled, 
  onScheduledChange,
  discount = 30 
}: RideOptionsProps) => {
  return (
    <div className="space-y-4">
      {/* Covoiturage option */}
      <Card 
        variant="glass" 
        className={`
          cursor-pointer transition-all duration-300 border-amber-500/30
          ${covoiturage 
            ? 'bg-amber-400/10 border-amber-400/60 ring-2 ring-amber-400/30' 
            : 'hover:border-amber-400/60'
          }
        `}
        onClick={() => onCovoiturageChange(!covoiturage)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-amber-400/20 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-amber-400" />
                </div>
                {covoiturage && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
                    <Percent className="w-2 h-2 text-black" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-white font-medium">Covoiturage</p>
                <p className="text-gray-400 text-sm">
                  Partagez votre trajet et économisez
                </p>
              </div>
            </div>
            
            <div className="text-right">
              {covoiturage && (
                <div className="bg-green-400/20 px-3 py-1 rounded-full mb-1">
                  <span className="text-green-300 font-bold text-sm">
                    -{discount}%
                  </span>
                </div>
              )}
              <div className="w-12 h-6 bg-gray-600 rounded-full relative transition-colors duration-300">
                <div className={`
                  absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300
                  ${covoiturage ? 'translate-x-6 bg-amber-400' : 'translate-x-1'}
                `}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scheduled ride option */}
      <Card 
        variant="glass" 
        className={`
          cursor-pointer transition-all duration-300 border-purple-500/30
          ${scheduled 
            ? 'bg-purple-400/10 border-purple-400/60 ring-2 ring-purple-400/30' 
            : 'hover:border-purple-400/60'
          }
        `}
        onClick={() => onScheduledChange(!scheduled)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-purple-400/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-purple-400" />
                </div>
                {scheduled && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-400 rounded-full flex items-center justify-center">
                    <Tag className="w-2 h-2 text-white" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-white font-medium">Programmer</p>
                <p className="text-gray-400 text-sm">
                  Réservez pour plus tard
                </p>
              </div>
            </div>
            
            <div className="text-right">
              {scheduled && (
                <div className="bg-purple-400/20 px-3 py-1 rounded-full mb-1">
                  <span className="text-purple-300 font-bold text-sm">
                    Planifié
                  </span>
                </div>
              )}
              <div className="w-12 h-6 bg-gray-600 rounded-full relative transition-colors duration-300">
                <div className={`
                  absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300
                  ${scheduled ? 'translate-x-6 bg-purple-400' : 'translate-x-1'}
                `}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Options summary */}
      {(covoiturage || scheduled) && (
        <Card variant="gradient" className="border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Tag className="w-4 h-4 text-amber-600" />
                <span className="text-amber-800 font-medium">Options sélectionnées</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                {covoiturage && (
                  <div className="bg-green-100 px-2 py-1 rounded-full">
                    <span className="text-green-700 font-medium">
                      Covoiturage -{discount}%
                    </span>
                  </div>
                )}
                {scheduled && (
                  <div className="bg-purple-100 px-2 py-1 rounded-full">
                    <span className="text-purple-700 font-medium">
                      Programmé
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { RideOptions };
