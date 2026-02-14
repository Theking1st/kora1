'use client';

import { useState } from 'react';
import { Menu, User, Bell, Moon, Sun } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

interface WowHeaderProps {
  user: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
  };
  onMenuClick: () => void;
  dbStatus?: 'connecting' | 'connected' | 'disconnected';
}

const WowHeader = ({ user, onMenuClick, dbStatus }: WowHeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const { theme, toggleTheme, isRefreshing } = useTheme();

  return (
    <div className="fixed top-0 left-0 right-0 z-30">
      {/* Premium glassmorphism background */}
      <div className={`backdrop-blur-2xl border-b ${
        theme === 'dark' 
          ? 'bg-gray-950/80 border-gray-800/50' 
          : 'bg-white/80 border-gray-200/50'
      }`}>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo and menu */}
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={onMenuClick}
                className={`transition-all duration-200 ${
                  theme === 'dark' 
                    ? 'text-gray-300 hover:text-white hover:bg-gray-800/50' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 shadow-yellow-500/30' 
                    : 'bg-gradient-to-br from-yellow-500 to-yellow-600 shadow-yellow-600/30'
                }`}>
                  <span className="text-black font-bold text-sm">K</span>
                </div>
                <div>
                  <h2 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>KoraGo</h2>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>VTC Douala</p>
                </div>
              </div>
              <p className={`text-xs font-light ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>Mobilité Premium</p>
            </div>
            
            {/* Right side actions */}
            <div className="flex items-center space-x-3">
              {/* Database status indicator */}
              {dbStatus && (
                <div className="flex items-center space-x-2 mr-3">
                  <div className={`w-2 h-2 rounded-full ${
                    dbStatus === 'connected' ? 'bg-green-500' :
                    dbStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                    'bg-red-500'
                  }`}></div>
                  <span className={`text-xs font-medium ${
                    dbStatus === 'connected' ? 'text-green-500' :
                    dbStatus === 'connecting' ? 'text-yellow-500' :
                    'text-red-500'
                  }`}>
                    {dbStatus === 'connected' ? 'BD' :
                     dbStatus === 'connecting' ? 'Connexion...' :
                     'BD Hors ligne'}
                  </span>
                </div>
              )}
              
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                disabled={isRefreshing}
                className={`transition-all duration-200 ${
                  theme === 'dark' 
                    ? 'text-gray-300 hover:text-white hover:bg-gray-800/50' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                } ${isRefreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isRefreshing ? (
                  <div className="w-5 h-5 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                ) : theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </Button>
              
              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`transition-all duration-200 ${
                    theme === 'dark' 
                      ? 'text-gray-300 hover:text-white hover:bg-gray-800/50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                </Button>
                
                {/* Notification badge */}
                <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-yellow-400 border-gray-950 shadow-yellow-400/50' 
                    : 'bg-yellow-500 border-white shadow-yellow-500/50'
                }`}></div>
              </div>
              
              {/* User profile */}
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className={`font-semibold text-sm ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {user.prenom}
                  </p>
                  <p className={`text-xs font-light ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {user.nom}
                  </p>
                </div>
                
                <div className="relative">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600' 
                      : 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300'
                  }`}>
                    <span className={`font-bold text-sm ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {user.prenom?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  
                  {/* Online status indicator */}
                  <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-green-400 border-gray-950 shadow-green-400/50' 
                      : 'bg-green-500 border-white shadow-green-500/50'
                  }`}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { WowHeader };
