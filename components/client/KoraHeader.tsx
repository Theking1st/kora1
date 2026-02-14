'use client';

import { useState } from 'react';
import { Menu, User, Star, Bell, Settings } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

interface KoraHeaderProps {
  user: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
  };
  onMenuClick: () => void;
}

const KoraHeader = ({ user, onMenuClick }: KoraHeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="absolute top-0 left-0 right-0 z-20 p-4">
      {/* Background glassmorphism */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl border-b border-white/10"></div>
      
      <div className="relative flex items-center justify-between">
        {/* Logo et menu */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMenuClick}
            className="text-white hover:bg-white/10 border-white/20"
          >
            <Menu className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              {/* Effet glow */}
              <div className="absolute inset-0 bg-amber-400/20 rounded-xl blur-lg"></div>
              <div className="relative w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-black font-bold text-lg">K</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">KoraGO</h1>
              <p className="text-xs text-amber-300 font-medium">La mobilité intelligente</p>
            </div>
          </div>
        </div>
        
        {/* Profil et actions */}
        <div className="flex items-center space-x-3">
          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-white hover:bg-white/10 border-white/20 relative"
            >
              <Bell className="w-5 h-5" />
              {/* Badge de notification */}
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-black"></div>
            </Button>
            
            {/* Dropdown notifications */}
            {showNotifications && (
              <Card variant="glass" className="absolute right-0 top-12 w-80 border-amber-500/30">
                <CardContent className="p-4">
                  <h3 className="text-white font-semibold mb-3">Notifications</h3>
                  <div className="space-y-2">
                    <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                      <p className="text-white text-sm">Promotion -30% sur votre prochaine course!</p>
                      <p className="text-gray-400 text-xs mt-1">Il y a 2 min</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-lg">
                      <p className="text-white text-sm">Votre course a été notée 5⭐</p>
                      <p className="text-gray-400 text-xs mt-1">Il y a 1h</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Profil */}
          <Card variant="glass" className="border-amber-500/30 hover:border-amber-400/60 transition-all duration-300">
            <CardContent className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-black font-bold text-sm">
                    {user.prenom?.[0]?.toUpperCase()}
                  </span>
                </div>
                {/* Status indicator */}
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-black"></div>
              </div>
              
              <div className="text-right">
                <p className="text-white font-medium text-sm">
                  {user.prenom} {user.nom}
                </p>
                <p className="text-gray-400 text-xs">En ligne</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export { KoraHeader };
