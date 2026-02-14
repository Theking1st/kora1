'use client';

import { useState, useEffect } from 'react';
import { 
  Clock, FileText, CheckCircle, AlertCircle, 
  User, Car, Phone, Mail, LogOut
} from 'lucide-react';

interface ChauffeurInfo {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo_profil_url?: string;
  created_at: string;
  documents: {
    type: string;
    nom_fichier: string;
    statut: string;
  }[];
}

export default function ChauffeurEnAttente() {
  const [loading, setLoading] = useState(true);
  const [chauffeur, setChauffeur] = useState<ChauffeurInfo | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    const checkChauffeurStatus = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/auth/login';
          return;
        }

        const response = await fetch('/api/chauffeur/status', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        
        if (data.success && data.verified) {
          // Chauffeur validé, rediriger vers le dashboard
          window.location.href = '/chauffeur/dashboard';
          return;
        }

        // Récupérer les informations du chauffeur
        await loadChauffeurInfo();
        
      } catch (error) {
        console.error('Erreur vérification statut:', error);
        window.location.href = '/auth/login';
      } finally {
        setLoading(false);
      }
    };

    checkChauffeurStatus();
  }, []);

  const loadChauffeurInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/info', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setChauffeur(data.chauffeur);
      }
    } catch (error) {
      console.error('Erreur chargement info chauffeur:', error);
    }
  };

  const checkStatus = async () => {
    setCheckingStatus(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/chauffeur/status', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success && data.verified) {
        window.location.href = '/chauffeur/dashboard';
      }
    } catch (error) {
      console.error('Erreur vérification statut:', error);
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/auth/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Car className="w-8 h-8 text-yellow-400" />
              <div>
                <h1 className="text-xl font-bold text-white">KoraGo Chauffeur</h1>
                <p className="text-sm text-gray-400">Espace chauffeur</p>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          {/* Statut en attente */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-500/20 rounded-full mb-4">
              <Clock className="w-10 h-10 text-yellow-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Votre compte est en cours de validation
            </h2>
            <p className="text-gray-300 text-lg">
              Nos équipes examinent actuellement vos documents
            </p>
          </div>

          {/* Informations du chauffeur */}
          {chauffeur && (
            <div className="bg-white/5 rounded-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <User className="w-5 h-5 text-blue-400" />
                <span>Vos informations</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-400">Nom complet</p>
                    <p className="text-white font-semibold">
                      {chauffeur.nom} {chauffeur.prenom}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Email</p>
                    <p className="text-white font-semibold flex items-center space-x-2">
                      <Mail className="w-4 h-4" />
                      <span>{chauffeur.email}</span>
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-400">Téléphone</p>
                    <p className="text-white font-semibold flex items-center space-x-2">
                      <Phone className="w-4 h-4" />
                      <span>{chauffeur.telephone}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Date d'inscription</p>
                    <p className="text-white font-semibold">
                      {new Date(chauffeur.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Documents soumis */}
          {chauffeur && chauffeur.documents && (
            <div className="bg-white/5 rounded-xl p-6 mb-8">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-green-400" />
                <span>Documents soumis</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {chauffeur.documents.map((doc, index) => (
                  <div key={index} className="bg-white/5 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium capitalize">
                        {doc.type.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-gray-400">{doc.nom_fichier}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {doc.statut === 'en_attente' && (
                        <div className="flex items-center space-x-1 text-yellow-400">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">En attente</span>
                        </div>
                      )}
                      {doc.statut === 'valide' && (
                        <div className="flex items-center space-x-1 text-green-400">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm">Validé</span>
                        </div>
                      )}
                      {doc.statut === 'rejete' && (
                        <div className="flex items-center space-x-1 text-red-400">
                          <AlertCircle className="w-4 h-4" />
                          <span className="text-sm">Rejeté</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Message informatif */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-blue-400 mt-1" />
              <div>
                <h4 className="text-white font-semibold mb-2">
                  Que se passe-t-il maintenant ?
                </h4>
                <ul className="text-gray-300 space-y-2 text-sm">
                  <li>• Nos équipes administratives vérifient vos documents</li>
                  <li>• Le processus de validation prend généralement 24-48h</li>
                  <li>• Vous recevrez un email dès que votre compte sera validé</li>
                  <li>• Vous pouvez vérifier le statut à tout moment</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bouton de vérification */}
          <div className="text-center">
            <button
              onClick={checkStatus}
              disabled={checkingStatus}
              className="bg-yellow-500 text-black px-8 py-3 rounded-xl font-semibold hover:bg-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
            >
              {checkingStatus ? (
                <>
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>Vérification...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Vérifier le statut</span>
                </>
              )}
            </button>
            
            <p className="text-gray-400 text-sm mt-3">
              Revenez régulièrement pour vérifier l'avancement de votre validation
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
