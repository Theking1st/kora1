'use client';

import { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { Card, CardContent } from './ui/Card';
import { 
  User, Phone, Lock, Eye, EyeOff, Shield, Settings, 
  CheckCircle, AlertTriangle, Save
} from 'lucide-react';

interface AdminInfo {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
}

export default function AdminProfileSettings() {
  const [adminInfo, setAdminInfo] = useState<AdminInfo | null>(null);
  const [isDefaultAdmin, setIsDefaultAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newTelephone, setNewTelephone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchAdminInfo();
  }, []);

  const fetchAdminInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('/api/admin/update-credentials', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setAdminInfo(data.admin);
        setNewTelephone(data.admin.telephone);
        setIsDefaultAdmin(data.isDefaultAdmin);
      }
    } catch (error) {
      console.error('Erreur récupération infos admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    // Validation
    if (!currentPassword || !newTelephone || !newPassword || !confirmPassword) {
      setErrorMessage('Tous les champs sont requis');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    // Validation téléphone
    const phoneRegex = /^\+?[0-9]{1,4}[\s]?[0-9]{1,4}[\s]?[0-9]{1,4}[\s]?[0-9]{1,4}[\s]?[0-9]{1,4}$/;
    const cleanPhone = newTelephone.replace(/\s/g, ''); // Supprimer les espaces pour validation
    
    if (!phoneRegex.test(newTelephone) || cleanPhone.length < 10 || cleanPhone.length > 15) {
      setErrorMessage('Format de numéro de téléphone invalide (ex: +237 6XX XXX XXX)');
      return;
    }

    setUpdating(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setErrorMessage('Session expirée');
        return;
      }

      const response = await fetch('/api/admin/update-credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          telephone: newTelephone.replace(/\s/g, ''),
          password: newPassword,
          currentPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMessage('Identifiants mis à jour avec succès !');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        // Mettre à jour les infos locales
        if (adminInfo) {
          setAdminInfo({ ...adminInfo, telephone: newTelephone });
        }
        
        // Si c'était l'admin par défaut, ce n'est plus le cas
        if (isDefaultAdmin) {
          setIsDefaultAdmin(false);
        }

        // Mettre à jour le localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        user.telephone = newTelephone;
        localStorage.setItem('user', JSON.stringify(user));

      } else {
        setErrorMessage(data.error || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur mise à jour:', error);
      setErrorMessage('Erreur serveur');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-white">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Paramètres du compte</h2>
            <p className="text-gray-400 text-sm">Gérez vos identifiants administrateur</p>
          </div>
        </div>
      </div>

      {/* Alerte Admin Par Défaut */}
      {isDefaultAdmin && (
        <Card className="border-amber-500/30 bg-amber-500/10">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-amber-300 font-medium mb-1">Compte administrateur par défaut</h4>
                <p className="text-amber-200 text-sm">
                  Vous utilisez les identifiants par défaut fournis par les développeurs. 
                  Il est recommandé de les modifier pour des raisons de sécurité.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Informations Actuelles */}
      {adminInfo && (
        <Card variant="glass" className="border-white/20">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-purple-400" />
              Informations actuelles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-sm mb-1">Nom complet</p>
                <p className="text-white font-medium">{adminInfo.prenom} {adminInfo.nom}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Email</p>
                <p className="text-white font-medium">{adminInfo.email}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Téléphone actuel</p>
                <p className="text-white font-medium">{adminInfo.telephone}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">Statut</p>
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-300 font-medium">Administrateur</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Formulaire de Modification */}
      <Card variant="glass" className="border-white/20">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Lock className="w-5 h-5 mr-2 text-purple-400" />
            Modifier les identifiants
          </h3>
          
          <form onSubmit={handleUpdateCredentials} className="space-y-4">
            {/* Mot de passe actuel */}
            <div>
              <label className="text-white text-sm mb-2 block">Mot de passe actuel *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Entrez votre mot de passe actuel"
                  className="w-full pl-10 pr-12 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Nouveau téléphone */}
            <div>
              <label className="text-white text-sm mb-2 block">Nouveau numéro de téléphone *</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  value={newTelephone}
                  onChange={(e) => setNewTelephone(e.target.value)}
                  placeholder="+237 6XX XXX XXX ou +237 612345678"
                  className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
            </div>

            {/* Nouveau mot de passe */}
            <div>
              <label className="text-white text-sm mb-2 block">Nouveau mot de passe *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 caractères"
                  className="w-full pl-10 pr-12 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirmation mot de passe */}
            <div>
              <label className="text-white text-sm mb-2 block">Confirmer le mot de passe *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirmez le nouveau mot de passe"
                  className="w-full pl-10 pr-12 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Messages */}
            {successMessage && (
              <div className="flex items-center space-x-2 p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <p className="text-emerald-300 text-sm">{successMessage}</p>
              </div>
            )}

            {errorMessage && (
              <div className="flex items-center space-x-2 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <p className="text-red-300 text-sm">{errorMessage}</p>
              </div>
            )}

            {/* Bouton de soumission */}
            <Button
              type="submit"
              disabled={updating}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center"
            >
              {updating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Mise à jour en cours...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Mettre à jour les identifiants
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Instructions de sécurité */}
      <Card variant="glass" className="border-blue-500/30">
        <CardContent className="p-4">
          <h4 className="text-blue-300 font-medium mb-2 flex items-center">
            <Shield className="w-4 h-4 mr-2" />
            Conseils de sécurité
          </h4>
          <ul className="text-blue-200 text-sm space-y-1">
            <li>• Utilisez un mot de passe complexe avec lettres, chiffres et symboles</li>
            <li>• Ne partagez jamais vos identifiants administrateur</li>
            <li>• Changez régulièrement votre mot de passe</li>
            <li>• Utilisez un numéro de téléphone sécurisé</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
