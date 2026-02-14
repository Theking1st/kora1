'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Settings, Bell, Shield, Moon, Sun, Globe, Smartphone, LogOut, Phone, AlertTriangle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

export default function ClientSettings() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState('fr');
  const [emergencyNumber, setEmergencyNumber] = useState('');
  const [sosEnabled, setSosEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Charger les préférences depuis localStorage
    const savedNotifications = localStorage.getItem('notifications');
    const savedLanguage = localStorage.getItem('language');
    const savedEmergencyNumber = localStorage.getItem('emergencyNumber');
    const savedSosEnabled = localStorage.getItem('sosEnabled');
    
    if (savedNotifications) setNotifications(savedNotifications === 'true');
    if (savedLanguage) setLanguage(savedLanguage);
    if (savedEmergencyNumber) {
      setEmergencyNumber(savedEmergencyNumber);
      setIsSaved(true); // Marquer comme sauvegardé si un numéro existe
    }
    if (savedSosEnabled) setSosEnabled(savedSosEnabled === 'true');
  }, []);

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      // Sauvegarder les préférences
      localStorage.setItem('notifications', notifications.toString());
      localStorage.setItem('language', language);
      localStorage.setItem('emergencyNumber', emergencyNumber);
      localStorage.setItem('sosEnabled', sosEnabled.toString());
      
      // Simuler une sauvegarde serveur
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Marquer comme sauvegardé
      setIsSaved(true);
      
    } catch (error) {
      console.error('Erreur sauvegarde paramètres:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModifyNumber = () => {
    setIsSaved(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('userData');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    router.push('/auth/login/client');
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-lg border-b ${
        theme === 'dark' ? 'bg-black/90 border-gray-800' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className={`p-3 rounded-xl transition-all hover:scale-105 ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r ${
                theme === 'dark' 
                  ? 'from-amber-400 to-orange-400 bg-clip-text text-transparent' 
                  : 'from-amber-600 to-orange-600 bg-clip-text text-transparent'
              }`}>
                Paramètres
              </h1>
              <p className={`text-sm mt-1 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Gérer vos préférences et sécurité
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Sécurité */}
        <div className={`rounded-3xl border shadow-2xl overflow-hidden ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700 shadow-black/60' 
            : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-gray-400/60'
        }`}>
          <div className={`p-8 border-b ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-xl ${
                theme === 'dark' ? 'bg-red-500/20' : 'bg-red-100'
              }`}>
                <Shield className={`w-6 h-6 ${
                  theme === 'dark' ? 'text-red-400' : 'text-red-600'
                }`} />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Sécurité
                </h2>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Configurez vos options de sécurité et d'urgence
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-8 space-y-8">
            {/* SOS */}
            <div className={`p-8 rounded-2xl border ${
              theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${
                    theme === 'dark' ? 'bg-red-500/20' : 'bg-red-100'
                  }`}>
                    <AlertTriangle className={`w-6 h-6 ${
                      theme === 'dark' ? 'text-red-400' : 'text-red-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-semibold ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      Bouton SOS
                    </h3>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      Appel d'urgence automatique en cas de danger
                    </p>
                  </div>
                </div>
                
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sosEnabled}
                    onChange={(e) => setSosEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-16 h-9 rounded-full transition-colors flex items-center ${
                    theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'
                  } peer-checked:bg-green-500 peer-checked:scale-105 transition-all`}>
                    <div className={`w-7 h-7 bg-white rounded-full shadow-lg transform transition-transform ml-1 ${
                      sosEnabled ? 'translate-x-7' : 'translate-x-0'
                    }`}></div>
                  </div>
                </label>
              </div>
              
              {/* Séparation visuelle */}
              {sosEnabled && (
                <div className={`border-t ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}></div>
              )}
              
              {sosEnabled && (
              <>
                {!isSaved ? (
                  <div className="space-y-4">
                    <div>
                      <label className={`block text-sm font-medium mb-3 ${
                        theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        <Phone className="w-4 h-4 inline mr-2" />
                        Numéro d'urgence
                      </label>
                      <input
                        type="tel"
                        value={emergencyNumber}
                        onChange={(e) => setEmergencyNumber(e.target.value)}
                        placeholder="+237 69 59 61 093"
                        className={`w-full px-6 py-4 rounded-xl border text-lg transition-all ${
                          theme === 'dark'
                            ? 'bg-gray-700/50 border-gray-600 text-white focus:border-red-500 focus:ring-4 focus:ring-red-500/20'
                            : 'bg-white border-gray-300 text-gray-900 focus:border-red-500 focus:ring-4 focus:ring-red-500/20'
                        }`}
                      />
                    </div>
                    
                    <div className="flex space-x-4">
                      <Button
                        onClick={handleSaveSettings}
                        disabled={!emergencyNumber || loading}
                        className={`flex-1 px-6 py-4 rounded-xl font-semibold transition-all hover:scale-105 shadow-lg ${
                          !emergencyNumber || loading
                            ? 'bg-gray-400 cursor-not-allowed'
                            : theme === 'dark'
                              ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
                              : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
                        }`}
                      >
                        {loading ? 'Sauvegarde...' : 'Enregistrer le numéro SOS'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className={`p-6 rounded-2xl border ${
                      theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-medium mb-2 ${
                            theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            <Phone className="w-4 h-4 inline mr-2" />
                            Numéro d'urgence enregistré
                          </p>
                          <p className={`text-xl font-semibold ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {emergencyNumber}
                          </p>
                        </div>
                        <div className={`p-3 rounded-full ${
                          theme === 'dark' ? 'bg-green-500/20' : 'bg-green-100'
                        }`}>
                          <Shield className={`w-6 h-6 ${
                            theme === 'dark' ? 'text-green-400' : 'text-green-600'
                          }`} />
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-4">
                      <Button
                        onClick={handleModifyNumber}
                        className={`flex-1 px-6 py-4 rounded-xl font-semibold transition-all hover:scale-105 shadow-lg ${
                          theme === 'dark'
                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-amber-500/40'
                            : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-amber-500/40'
                        }`}
                      >
                        Modifier le numéro
                      </Button>
                    </div>
                  </div>
                )}
                
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {isSaved 
                    ? "✅ Numéro configuré. Le bouton SOS apparaîtra pendant vos courses et appellera automatiquement ce numéro en cas d'urgence."
                    : "⚠️ Configurez votre numéro d'urgence pour activer le bouton SOS pendant vos courses."
                  }
                </p>
              </>
            )}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className={`rounded-3xl border shadow-2xl overflow-hidden ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700 shadow-black/60' 
            : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-gray-400/60'
        }`}>
          <div className={`p-8 border-b ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-xl ${
                theme === 'dark' ? 'bg-amber-500/20' : 'bg-amber-100'
              }`}>
                <Bell className={`w-6 h-6 ${
                  theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                }`} />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Notifications
                </h2>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Gérer les alertes et notifications
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Notifications push
                </h3>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Recevoir les alertes de courses et promotions
                </p>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="sr-only peer"
                />
                <div className={`w-14 h-8 rounded-full transition-colors ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'
                } peer-checked:bg-green-500 peer-checked:scale-105 transition-all`}>
                  <div className={`w-6 h-6 bg-white rounded-full shadow-lg transform transition-transform ${
                    notifications ? 'translate-x-6' : 'translate-x-1'
                  }`}></div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Préférences */}
        <div className={`rounded-3xl border shadow-2xl overflow-hidden ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700 shadow-black/60' 
            : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-gray-400/60'
        }`}>
          <div className={`p-8 border-b ${
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-xl ${
                theme === 'dark' ? 'bg-blue-500/20' : 'bg-blue-100'
              }`}>
                <Globe className={`w-6 h-6 ${
                  theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
                }`} />
              </div>
              <div>
                <h2 className={`text-2xl font-bold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Préférences
                </h2>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Personnaliser votre expérience
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-8 space-y-6">
            {/* Thème */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`text-lg font-semibold ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Apparence
                </h3>
                <p className={`text-sm ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Mode sombre ou clair
                </p>
              </div>
              
              <Button
                onClick={toggleTheme}
                className={`p-4 rounded-xl transition-all hover:scale-105 shadow-lg ${
                  theme === 'dark'
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                {theme === 'dark' ? (
                  <Sun className="w-6 h-6" />
                ) : (
                  <Moon className="w-6 h-6" />
                )}
              </Button>
            </div>

            {/* Langue */}
            <div>
              <label className={`block text-sm font-medium mb-3 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                <Globe className="w-4 h-4 inline mr-2" />
                Langue
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={`w-full px-6 py-4 rounded-xl border text-lg transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-700/50 border-gray-600 text-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                }`}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            onClick={handleSaveSettings}
            disabled={loading}
            className={`flex-1 px-8 py-4 rounded-2xl font-semibold transition-all hover:scale-105 shadow-lg ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : theme === 'dark'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
            }`}
          >
            {loading ? 'Sauvegarde...' : 'Sauvegarder les paramètres'}
          </Button>
          
          <Button
            onClick={handleLogout}
            className={`flex-1 px-8 py-4 rounded-2xl font-semibold transition-all hover:scale-105 shadow-lg ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-red-500/40'
                : 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-red-500/40'
            }`}
          >
            <LogOut className="w-5 h-5 mr-2" />
            Déconnexion
          </Button>
        </div>
      </div>
    </div>
  );
}
