'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, Camera, Save, Shield, Upload, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

export default function ClientProfile() {
  const router = useRouter();
  const { theme } = useTheme();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    photo_profil_url: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const userData = localStorage.getItem('userData');
        if (!userData) {
          router.push('/auth/login/client');
          return;
        }

        const user = JSON.parse(userData);
        setUserData(user);
        setFormData({
          nom: user.nom || '',
          prenom: user.prenom || '',
          telephone: user.telephone || '',
          email: user.email || '',
          photo_profil_url: user.photo_profil_url || ''
        });
      } catch (error) {
        console.error('Erreur chargement données:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [router]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      // Simulation de sauvegarde avec photo
      const updatedUser = { 
        ...userData, 
        ...formData,
        photo_profil_url: previewUrl || formData.photo_profil_url
      };
      
      // Appel API pour mettre à jour le profil
      const response = await fetch('/api/client/user', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userData.id,
          ...formData,
          photo_profil_url: previewUrl || formData.photo_profil_url
        }),
      });

      if (response.ok) {
        localStorage.setItem('userData', JSON.stringify(updatedUser));
        setUserData(updatedUser);
        setIsEditing(false);
        setSelectedFile(null);
        setPreviewUrl(null);
      }
    } catch (error) {
      console.error('Erreur mise à jour:', error);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSelectedFile(null);
    setPreviewUrl(null);
    // Restaurer les données originales
    if (userData) {
      setFormData({
        nom: userData.nom || '',
        prenom: userData.prenom || '',
        telephone: userData.telephone || '',
        email: userData.email || '',
        photo_profil_url: userData.photo_profil_url || ''
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-lg border-b ${
        theme === 'dark' ? 'bg-black/90 border-gray-800' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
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
                  Mon Profil
                </h1>
                <p className={`text-sm mt-1 ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Gérer mes informations personnelles
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className={`rounded-3xl border shadow-2xl overflow-hidden ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-gray-700 shadow-black/60' 
            : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-gray-400/60'
        }`}>
          {/* Photo de profil avec fond premium */}
          <div className={`relative h-72 bg-gradient-to-br ${
            theme === 'dark' 
              ? 'from-amber-600/30 via-amber-500/20 to-orange-600/30' 
              : 'from-amber-500/20 via-amber-400/10 to-orange-500/20'
          }`}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            <div className="absolute bottom-0 left-8 transform translate-y-1/2">
              <div className={`relative w-36 h-36 rounded-3xl flex items-center justify-center border-4 shadow-2xl overflow-hidden ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-gray-700 to-gray-800 border-amber-500/40 shadow-black/50' 
                  : 'bg-gradient-to-br from-gray-100 to-gray-200 border-amber-500/60 shadow-gray-400/50'
              }`}>
                {(previewUrl || formData.photo_profil_url) ? (
                  <img 
                    src={previewUrl || formData.photo_profil_url} 
                    alt="Profil" 
                    className="w-full h-full rounded-3xl object-cover"
                  />
                ) : (
                  <span className={`font-bold text-6xl bg-gradient-to-br ${
                    theme === 'dark' 
                      ? 'from-amber-400 to-orange-400 bg-clip-text text-transparent' 
                      : 'from-amber-600 to-orange-600 bg-clip-text text-transparent'
                  }`}>
                    {formData?.prenom?.[0]?.toUpperCase()}
                  </span>
                )}
                
                {isEditing && (
                  <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center backdrop-blur-sm">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label 
                      htmlFor="photo-upload"
                      className={`w-full h-full flex items-center justify-center cursor-pointer transition-all hover:bg-black/30 rounded-3xl ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {selectedFile ? (
                        <div className="text-center">
                          <Upload className="w-10 h-10 mx-auto mb-3" />
                          <p className="text-sm font-medium">{selectedFile.name}</p>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              setSelectedFile(null);
                              setPreviewUrl(null);
                            }}
                            className="mt-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Camera className="w-10 h-10 mx-auto mb-3" />
                          <p className="text-sm font-medium">Changer la photo</p>
                        </div>
                      )}
                    </label>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Informations utilisateur */}
          <div className="px-8 pt-24 pb-10">
            <div className="flex items-start justify-between mb-10">
              <div>
                <h2 className={`text-5xl font-bold bg-gradient-to-r ${
                  theme === 'dark' 
                    ? 'from-white to-gray-300 bg-clip-text text-transparent' 
                    : 'from-gray-900 to-gray-700 bg-clip-text text-transparent'
                }`}>
                  {formData?.prenom} {formData?.nom}
                </h2>
                <p className={`text-lg font-medium mt-3 px-4 py-2 rounded-full inline-flex items-center ${
                  theme === 'dark' 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                    : 'bg-amber-100 text-amber-700 border border-amber-200'
                }`}>
                  <Shield className="w-5 h-5 mr-2" />
                  Client KoraGo Vérifié
                </p>
              </div>
              
              {isEditing ? (
                <div className="flex space-x-4">
                  <Button
                    onClick={handleCancelEdit}
                    className={`px-8 py-4 rounded-2xl font-semibold transition-all hover:scale-105 shadow-lg ${
                      theme === 'dark'
                        ? 'bg-gray-600 hover:bg-gray-700 text-white shadow-gray-600/30'
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700 shadow-gray-400/30'
                    }`}
                  >
                    Annuler
                  </Button>
                  <Button
                    onClick={handleSave}
                    className={`px-8 py-4 rounded-2xl font-semibold transition-all hover:scale-105 shadow-lg ${
                      theme === 'dark'
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-green-500/40'
                    }`}
                  >
                    <Save className="w-5 h-5 mr-3" />
                    Enregistrer
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setIsEditing(true)}
                  className={`px-8 py-4 rounded-2xl font-semibold transition-all hover:scale-105 shadow-lg ${
                    theme === 'dark'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-amber-500/40'
                      : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-amber-500/40'
                    }`}
                >
                  <User className="w-5 h-5 mr-3" />
                  Modifier le profil
                </Button>
              )}
            </div>

            {/* Formulaire */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className={`p-10 rounded-3xl border transition-all hover:shadow-xl ${
                theme === 'dark' 
                  ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600' 
                  : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              }`}>
                <label className={`block text-sm font-semibold mb-5 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Prénom
                </label>
                <input
                  type="text"
                  value={isEditing ? formData.prenom : userData?.prenom}
                  onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                  disabled={!isEditing}
                  className={`w-full px-8 py-5 rounded-2xl border text-xl transition-all ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-gray-700/50 border-gray-600 text-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                      : theme === 'dark'
                        ? 'bg-gray-800/30 border-gray-700/50 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100/50 border-gray-200/50 text-gray-500 cursor-not-allowed'
                  }`}
                />
              </div>

              <div className={`p-10 rounded-3xl border transition-all hover:shadow-xl ${
                theme === 'dark' 
                  ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600' 
                  : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              }`}>
                <label className={`block text-sm font-semibold mb-5 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Nom
                </label>
                <input
                  type="text"
                  value={isEditing ? formData.nom : userData?.nom}
                  onChange={(e) => setFormData({...formData, nom: e.target.value})}
                  disabled={!isEditing}
                  className={`w-full px-8 py-5 rounded-2xl border text-xl transition-all ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-gray-700/50 border-gray-600 text-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                      : theme === 'dark'
                        ? 'bg-gray-800/30 border-gray-700/50 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100/50 border-gray-200/50 text-gray-500 cursor-not-allowed'
                  }`}
                />
              </div>

              <div className={`p-10 rounded-3xl border transition-all hover:shadow-xl ${
                theme === 'dark' 
                  ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600' 
                  : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              }`}>
                <label className={`block text-sm font-semibold mb-5 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <Phone className="w-5 h-5 inline mr-3" />
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={isEditing ? formData.telephone : userData?.telephone}
                  onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                  disabled={!isEditing}
                  className={`w-full px-8 py-5 rounded-2xl border text-xl transition-all ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-gray-700/50 border-gray-600 text-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                      : theme === 'dark'
                        ? 'bg-gray-800/30 border-gray-700/50 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100/50 border-gray-200/50 text-gray-500 cursor-not-allowed'
                  }`}
                />
              </div>

              <div className={`p-10 rounded-3xl border transition-all hover:shadow-xl ${
                theme === 'dark' 
                  ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600' 
                  : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              }`}>
                <label className={`block text-sm font-semibold mb-5 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  <Mail className="w-5 h-5 inline mr-3" />
                  Email
                </label>
                <input
                  type="email"
                  value={isEditing ? formData.email : userData?.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  disabled={!isEditing}
                  className={`w-full px-8 py-5 rounded-2xl border text-xl transition-all ${
                    isEditing
                      ? theme === 'dark'
                        ? 'bg-gray-700/50 border-gray-600 text-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20'
                      : theme === 'dark'
                        ? 'bg-gray-800/30 border-gray-700/50 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100/50 border-gray-200/50 text-gray-500 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
