'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../../components/admin/ui/Button';
import { Card, CardContent } from '../../../components/admin/ui/Card';
import { useTheme } from '../../../hooks/useTheme';
import AdminProfileSettings from '../../../components/admin/AdminProfileSettings';
import ChauffeurValidation from '../../../components/admin/ChauffeurValidation';
import { 
  Users, Car, Shield, CheckCircle, XCircle, Clock, 
  TrendingUp, Eye, Edit, Trash2, Search, Filter, FileText,
  UserCheck, AlertCircle, Settings, LogOut, Loader2, Phone, Mail
} from 'lucide-react';

interface User {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  role: string;
  verified: boolean;
  created_at: string;
  last_login?: string;
  photo_profil_url?: string;
  chauffeur_statut?: string;
  chauffeur_validation?: Date;
}

interface Stats {
  total_clients: number;
  total_chauffeurs: number;
  total_admins: number;
  chauffeurs_en_attente: number;
  courses_today: number;
  total_courses: number;
}

interface ChauffeurPending {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  photo_profil_url?: string;
  statut: string;
  raison_refus?: string;
  date_validation?: Date;
  created_at: string;
  documents: Array<{
    id: string;
    chauffeur_id: string;
    type_document: string;
    nom_fichier: string;
    contenu: string;
    type_mime: string;
    taille: number;
    date_upload: Date;
    statut: string;
  }>;
  vehicule_info: {
    marque: string;
    modele: string;
    annee: number;
    couleur: string;
    plaque: string;
    type_vehicule: string;
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const { theme } = useTheme();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState('');
  const [currentView, setCurrentView] = useState<'dashboard' | 'settings'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'client' | 'chauffeur' | 'admin'>('all');
  const [filterVerified, setFilterVerified] = useState<'all' | 'verified' | 'unverified'>('all');
  const [chauffeursPending, setChauffeursPending] = useState<ChauffeurPending[]>([]);
  const [selectedChauffeur, setSelectedChauffeur] = useState<ChauffeurPending | null>(null);
  const [showValidationModal, setShowValidationModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('🔄 === DÉBUT RÉCUPÉRATION DES DONNÉES ADMIN ===');
      console.log('📅 Timestamp:', new Date().toISOString());
      
      // Récupérer les statistiques depuis la base de données
      console.log('📊 Étape 1/3: Récupération des statistiques...');
      const statsResponse = await fetch('/api/admin/stats');
      console.log('📋 Stats response status:', statsResponse.status);
      
      const statsData = await statsResponse.json();
      console.log('📊 Stats response data:', statsData);
      
      if (statsData.success) {
        setStats(statsData.stats);
        console.log('✅ Statistiques récupérées avec succès:', statsData.stats);
        console.log('📈 Source des statistiques:', statsData.source);
      } else {
        console.log('❌ Erreur statistiques:', statsData.error);
        console.log('⚠️ Utilisation valeurs par défaut pour les stats');
        setStats({
          total_clients: 0,
          total_chauffeurs: 0,
          chauffeurs_en_attente: 0,
          total_admins: 0,
          courses_today: 0,
          total_courses: 0
        });
      }

      // Récupérer les chauffeurs en attente depuis la base de données
      console.log('🚗 Étape 2/3: Récupération des chauffeurs en attente...');
      const pendingResponse = await fetch('/api/admin/chauffeurs/pending');
      console.log('📋 Pending response status:', pendingResponse.status);
      
      const pendingData = await pendingResponse.json();
      console.log('🚗 Pending response data:', pendingData);
      
      if (pendingData.success) {
        setChauffeursPending(pendingData.chauffeurs);
        console.log(`✅ ${pendingData.chauffeurs.length} chauffeurs en attente récupérés`);
        console.log('📋 Source des chauffeurs:', pendingData.source);
        console.log('👤 Liste des chauffeurs en attente:', pendingData.chauffeurs.map(c => ({ id: c.id, nom: c.nom, prenom: c.prenom, statut: c.statut })));
      } else {
        console.log('❌ Erreur chauffeurs en attente:', pendingData.error);
        console.log('⚠️ Liste vide pour les chauffeurs en attente');
        setChauffeursPending([]);
      }

      // Récupérer les utilisateurs depuis la base de données
      console.log('👥 Étape 3/3: Récupération des utilisateurs...');
      let usersData = null;
      try {
        const usersResponse = await fetch('/api/admin/users');
        console.log('📋 Users response status:', usersResponse.status);
        
        usersData = await usersResponse.json();
        console.log('👥 Users response data:', usersData);
        
        if (usersData.success) {
          setUsers(usersData.users);
          console.log(`✅ ${usersData.users.length} utilisateurs récupérés depuis PostgreSQL`);
          console.log('📋 Source des utilisateurs:', usersData.source);
          console.log('👤 Liste des utilisateurs:', usersData.users.map(u => ({ id: u.id, nom: u.nom, prenom: u.prenom, role: u.role, verified: u.verified })));
        } else {
          console.log('❌ Erreur utilisateurs:', usersData.error);
          console.log('⚠️ Liste vide pour les utilisateurs');
          setUsers([]);
        }
      } catch (error) {
        console.log('❌ Erreur API users:', error);
        console.log('⚠️ Liste vide pour les utilisateurs');
        setUsers([]);
      }

      console.log('🎯 === FIN RÉCUPÉRATION DES DONNÉES ADMIN ===');
      console.log('📊 Résumé final:', {
        stats: statsData.success ? 'OK' : 'ERROR',
        chauffeurs: pendingData.success ? 'OK' : 'ERROR',
        users: usersData ? (usersData.success ? 'OK' : 'ERROR') : 'ERROR'
      });

    } catch (error) {
      console.error('❌ Erreur générale fetchData:', error);
      console.log('⚠️ Initialisation avec données vides');
      setStats({
        total_clients: 0,
        total_chauffeurs: 0,
        chauffeurs_en_attente: 0,
        total_admins: 0,
        courses_today: 0,
        total_courses: 0
      });
      
      setChauffeursPending([]);
      setUsers([]);
    } finally {
      setLoading(false);
      console.log('🏁 fetchData terminé, loading = false');
    }
  };

  const handleValidateChauffeur = (chauffeur: ChauffeurPending) => {
    setSelectedChauffeur(chauffeur);
    setShowValidationModal(true);
  };

  const handleValidationComplete = () => {
    setShowValidationModal(false);
    setSelectedChauffeur(null);
    fetchData(); // Rafraîchir les données
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.telephone.includes(searchTerm);
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesVerified = filterVerified === 'all' || 
                           (filterVerified === 'verified' && user.verified) ||
                           (filterVerified === 'unverified' && !user.verified);
    
    return matchesSearch && matchesRole && matchesVerified;
  });

  const handleVerifyUser = async (userId: string, verified: boolean) => {
    try {
      const response = await fetch('/api/admin/users/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, verified })
      });

      if (response.ok) {
        fetchData(); // Rafraîchir les données
      }
    } catch (error) {
      console.error('Erreur vérification utilisateur:', error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchData(); // Rafraîchir les données
      }
    } catch (error) {
      console.error('Erreur suppression utilisateur:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  const renderContent = () => {
    if (currentView === 'settings') {
      return <AdminProfileSettings />;
    }

    return (
      <>
        {/* Header Premium */}
        <div className="mb-8 bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">KoraControl</h1>
              <p className="text-purple-200 text-lg">Panneau d'administration KoraGo</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={handleLogout}
                variant="outline"
                className="border-purple-300 text-purple-300 hover:bg-purple-800 hover:text-white transition-all duration-300"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
              <Button
                onClick={() => setCurrentView('settings')}
                variant="outline"
                className="border-purple-300 text-purple-300 hover:bg-purple-800 hover:text-white transition-all duration-300"
              >
                <Settings className="w-4 h-4 mr-2" />
                Paramètres
              </Button>
            </div>
          </div>
        </div>

        {/* Statistiques Premium */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-amber-400">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Users className="w-8 h-8 text-amber-200" />
                </div>
                <div className="text-right">
                  <p className="text-amber-100 text-sm font-medium">Clients</p>
                  <p className="text-3xl font-bold text-white">{stats.total_clients}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-amber-100">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm">+12% ce mois</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-500 to-green-600 p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-emerald-400">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Car className="w-8 h-8 text-emerald-200" />
                </div>
                <div className="text-right">
                  <p className="text-emerald-100 text-sm font-medium">Chauffeurs</p>
                  <p className="text-3xl font-bold text-white">{stats.total_chauffeurs}</p>
                  {stats.chauffeurs_en_attente > 0 && (
                    <p className="text-orange-300 text-sm font-medium animate-pulse">{stats.chauffeurs_en_attente} en attente</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 text-emerald-100">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm">+8% ce mois</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-purple-400">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Shield className="w-8 h-8 text-purple-200" />
                </div>
                <div className="text-right">
                  <p className="text-purple-100 text-sm font-medium">Admins</p>
                  <p className="text-3xl font-bold text-white">{stats.total_admins}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-purple-100">
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm">Sécurisé</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border border-blue-400">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <TrendingUp className="w-8 h-8 text-blue-200" />
                </div>
                <div className="text-right">
                  <p className="text-blue-100 text-sm font-medium">Courses</p>
                  <p className="text-3xl font-bold text-white">{stats.total_courses}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-blue-100">
                <Clock className="w-5 h-5" />
                <span className="text-sm">{stats.courses_today} aujourd'hui</span>
              </div>
            </div>
          </div>
        )}

        {/* Filtres Mobile-First */}
        <Card variant="glass" className="border-white/20 mb-4 sm:mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, téléphone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm sm:text-base"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-4">
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value as any)}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm sm:text-base"
                >
                  <option value="all">Tous les rôles</option>
                  <option value="client">Clients</option>
                  <option value="chauffeur">Chauffeurs</option>
                  <option value="admin">Admins</option>
                </select>

                <select
                  value={filterVerified}
                  onChange={(e) => setFilterVerified(e.target.value as any)}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm sm:text-base"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="verified">Vérifiés</option>
                  <option value="unverified">Non vérifiés</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section Chauffeurs en Attente */}
        {chauffeursPending.length > 0 && (
          <Card className="mb-4 sm:mb-6 bg-gradient-to-br from-orange-50/80 to-red-50/80 border-orange-200/50 shadow-xl">
            <CardContent className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl">
                    <Clock className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  Chauffeurs en Attente
                </h2>
                <div className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full font-bold shadow-lg">
                  {chauffeursPending.length}
                </div>
              </div>
              
              <div className="space-y-4">
                {chauffeursPending.map((chauffeur, index) => (
                  <div key={chauffeur.id} className="group bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-400 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                            {chauffeur.prenom[0]}{chauffeur.nom[0]}
                          </div>
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-xl font-bold text-gray-900">{chauffeur.prenom} {chauffeur.nom}</p>
                          <div className="flex items-center gap-4 text-gray-600">
                            <span className="flex items-center gap-1">
                              <Phone className="w-4 h-4" />
                              {chauffeur.telephone}
                            </span>
                            <span className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              {chauffeur.email}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Car className="w-4 h-4" />
                              {chauffeur.vehicule_info.marque} {chauffeur.vehicule_info.modele}
                            </span>
                            <span className="bg-gray-100 px-2 py-1 rounded-full text-xs">
                              {chauffeur.vehicule_info.plaque}
                            </span>
                            <span className="flex items-center gap-1 text-orange-600 font-medium">
                              <FileText className="w-4 h-4" />
                              {chauffeur.documents.length} document(s)
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="hidden lg:block text-right space-y-1">
                          <p className="text-xs text-gray-500">Inscrit le</p>
                          <p className="text-sm font-medium text-gray-700">
                            {chauffeur.created_at ? new Date(chauffeur.created_at).toLocaleDateString('fr-FR') : 'Date inconnue'}
                          </p>
                        </div>
                        
                        <Button
                          onClick={() => handleValidateChauffeur(chauffeur)}
                          size="sm"
                          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Vérifier
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filtres Premium */}
            <div className="mb-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 shadow-lg border border-gray-200">
              <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Filtres et Recherche</h3>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Rechercher par nom, téléphone, email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                    
                    <select
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value as any)}
                      className="px-6 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="all">Tous les rôles</option>
                      <option value="client">Clients</option>
                      <option value="chauffeur">Chauffeurs</option>
                      <option value="admin">Admins</option>
                    </select>

                    <select
                      value={filterVerified}
                      onChange={(e) => setFilterVerified(e.target.value as any)}
                      className="px-6 py-3 bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="verified">Vérifiés</option>
                      <option value="unverified">Non vérifiés</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Résultats</p>
                    <p className="text-2xl font-bold text-gray-900">{filteredUsers.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Liste des Utilisateurs Premium */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  Utilisateurs de la plateforme
                </h3>
              </div>
              
              {filteredUsers.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg">Aucun utilisateur trouvé</p>
                  <p className="text-gray-400 text-sm mt-2">Essayez de modifier vos filtres de recherche</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rôle</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Inscription</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredUsers.map((user, index) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                                {user.prenom[0]}{user.nom[0]}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.prenom} {user.nom}
                                </div>
                                <div className="text-sm text-gray-500">
                                  ID: {user.id}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">
                              <div className="flex items-center gap-1">
                                <Phone className="w-4 h-4 text-gray-400" />
                                {user.telephone}
                              </div>
                              <div className="flex items-center gap-1 mt-1">
                                <Mail className="w-4 h-4 text-gray-400" />
                                {user.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              user.role === 'admin' 
                                ? 'bg-purple-100 text-purple-800' 
                                : user.role === 'chauffeur' 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {user.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                              {user.role === 'chauffeur' && <Car className="w-3 h-3 mr-1" />}
                              {user.role === 'client' && <Users className="w-3 h-3 mr-1" />}
                              {user.role}
                            </span>
                            {user.chauffeur_statut && (
                              <div className="mt-1">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                  user.chauffeur_statut === 'APPROVED' 
                                    ? 'bg-green-100 text-green-800' 
                                    : user.chauffeur_statut === 'PENDING' 
                                    ? 'bg-yellow-100 text-yellow-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.chauffeur_statut}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              user.verified 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {user.verified ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Vérifié
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Non vérifié
                                </>
                              )}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(user.created_at).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                            <div className="text-xs text-gray-400">
                              {new Date(user.created_at).toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              {user.role === 'chauffeur' && !user.verified && (
                                <Button
                                  size="sm"
                                  onClick={() => handleVerifyUser(user.id, true)}
                                  className="bg-emerald-500 hover:bg-emerald-600 text-white"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                              )}
                              {user.verified && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleVerifyUser(user.id, false)}
                                  className="border-yellow-400/50 text-yellow-400 hover:bg-yellow-50"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDeleteUser(user.id)}
                                className="border-red-400/50 text-red-400 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
        
        {/* Modal de validation */}
        {showValidationModal && selectedChauffeur && (
          <ChauffeurValidation
            chauffeur={selectedChauffeur}
            onValidationComplete={handleValidationComplete}
          />
        )}
      </>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header Mobile-First */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-40">
        <div className="px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg">
                <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-bold text-white">KoraControl</h1>
                <p className="text-xs sm:text-sm text-purple-300 hidden sm:block">Panel Administration</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentView(currentView === 'dashboard' ? 'settings' : 'dashboard')}
                className="border-purple-400/50 text-purple-300 px-3 py-1.5 sm:px-4 sm:py-2"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline ml-2">
                  {currentView === 'dashboard' ? 'Paramètres' : 'Dashboard'}
                </span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-red-400/50 text-red-300 px-3 py-1.5 sm:px-4 sm:py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline ml-2">Déconnexion</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6 sm:py-8 max-w-7xl mx-auto">
        {renderContent()}
      </div>
    </div>
  );
}
