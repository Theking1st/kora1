'use client';

import { useState } from 'react';
import { Button } from './ui/Button';
import { 
  Download, CheckCircle, XCircle, FileText, 
  User, Car, Loader2, X, Eye
} from 'lucide-react';

interface Document {
  id: string;
  type_document: string;
  nom_fichier: string;
  contenu: string;
  type_mime: string;
  taille: number;
  date_upload: Date;
  statut: string;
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
  documents: Document[];
  vehicule_info: {
    marque: string;
    modele: string;
    annee: number;
    couleur: string;
    plaque: string;
    type_vehicule: string;
  };
}

interface ChauffeurValidationProps {
  chauffeur: ChauffeurPending;
  onValidationComplete: () => void;
}

export default function ChauffeurValidation({ chauffeur, onValidationComplete }: ChauffeurValidationProps) {
  console.log('🚗 COMPOSANT CHAUFFEURVALIDATION CHARGÉ');
  
  const [loading, setLoading] = useState(false);
  const [rejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  console.log('🔍 CHAUFFEUR VALIDATION PROPS:', {
    id: chauffeur.id,
    nom: chauffeur.nom,
    statut: chauffeur.statut
  });

  const getDocumentTypeLabel = (type: string) => {
    switch (type) {
      case 'carte_identite': return 'Carte d\'identité';
      case 'permis_conduire': return 'Permis de conduire';
      case 'carte_grise': return 'Carte grise';
      case 'photo_vehicule': return 'Photo du véhicule';
      case 'photo_profil': return 'Photo de profil';
      default: return type;
    }
  };

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'carte_identite': return '🆔';
      case 'permis_conduire': return '🎫';
      case 'carte_grise': return '📄';
      case 'photo_vehicule': return '🚗';
      case 'photo_profil': return '👤';
      default: return '📄';
    }
  };

  const downloadDocument = (document: Document) => {
    if (document.contenu && document.contenu.startsWith('http')) {
      // Pour les URLs de fichiers, créer un lien de téléchargement
      const a = window.document.createElement('a');
      a.href = document.contenu;
      a.download = document.nom_fichier || 'document';
      a.target = '_blank';
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
    } else if (document.contenu && document.contenu.startsWith('data:')) {
      // Pour les images base64, créer un blob et télécharger
      const blob = new Blob([document.contenu.split(',')[1]], { type: document.type_mime });
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = document.nom_fichier || 'document';
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // Fallback
      console.log('Impossible de télécharger ce document:', document);
    }
  };

  const viewDocument = (document: Document) => {
    if (document.contenu && document.contenu.startsWith('http')) {
      // Pour les URLs de fichiers, ouvrir dans un nouvel onglet
      window.open(document.contenu, '_blank');
    } else if (document.contenu && document.contenu.startsWith('data:')) {
      // Pour les images base64, ouvrir dans un nouvel onglet
      window.open(document.contenu, '_blank');
    } else {
      // Pour les autres types, télécharger
      downloadDocument(document);
    }
  };

  const handleApprove = async () => {
    console.log('🟢 CLICK SUR BOUTON APPROUVER');
    setLoading(true);
    try {
      console.log('🟢 ENVOI DE LA REQUÊTE API...');
      const response = await fetch('/api/admin/chauffeurs/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chauffeurId: chauffeur.id,
          action: 'APPROVE'
        })
      });

      console.log('🟢 RÉPONSE API REÇUE:', response.status);
      const data = await response.json();
      console.log('🟢 DONNÉES API:', data);

      if (response.ok) {
        console.log('🟢 VALIDATION RÉUSSIE - FERMETURE MODALE');
        onValidationComplete();
      } else {
        console.log('❌ VALIDATION ÉCHOUÉE:', data);
      }
    } catch (error) {
      console.error('💥 ERREUR LORS DE LA VALIDATION:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/admin/chauffeurs/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chauffeurId: chauffeur.id,
          action: 'REJECT',
          reason: rejectReason
        })
      });

      if (response.ok) {
        onValidationComplete();
      }
    } catch (error) {
      console.error('Erreur validation:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-purple-800 text-white p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">Validation Chauffeur</h2>
                <p className="text-purple-100 mt-1">Examen complet du dossier</p>
              </div>
            </div>
            <button
              onClick={onValidationComplete}
              className="p-3 bg-white/20 rounded-2xl hover:bg-white/30 transition-colors backdrop-blur-sm"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
          <div className="mt-6 flex items-center gap-3 bg-white/10 rounded-2xl px-6 py-3 backdrop-blur-sm">
            <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
            <span className="text-purple-100 font-medium">Statut: {chauffeur.statut}</span>
            <span className="text-purple-200 text-sm">• En cours de vérification</span>
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(95vh-200px)]">
          {/* Informations Personnelles */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Informations Personnelles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Nom complet</p>
                <p className="font-medium">{chauffeur.prenom} {chauffeur.nom}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{chauffeur.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Téléphone</p>
                <p className="font-medium">{chauffeur.telephone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date d'inscription</p>
                <p className="font-medium">
                  {new Date(chauffeur.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </div>

          {/* Informations Véhicule */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Car className="w-5 h-5 text-purple-600" />
              Informations Véhicule
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Marque et modèle</p>
                <p className="font-medium">
                  {chauffeur.vehicule_info.marque} {chauffeur.vehicule_info.modele}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Année</p>
                <p className="font-medium">{chauffeur.vehicule_info.annee}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Couleur</p>
                <p className="font-medium">{chauffeur.vehicule_info.couleur}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Plaque d'immatriculation</p>
                <p className="font-medium">{chauffeur.vehicule_info.plaque}</p>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-purple-600" />
              Documents Soumis ({chauffeur.documents.length})
            </h3>
            <div className="space-y-4">
              {chauffeur.documents.map((doc) => (
                <div key={doc.id} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-purple-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getDocumentIcon(doc.type_document)}</span>
                      <div>
                        <p className="font-medium">{getDocumentTypeLabel(doc.type_document)}</p>
                        <p className="text-sm text-gray-500">{doc.nom_fichier}</p>
                        <p className="text-xs text-gray-400">
                          {(doc.taille / 1024).toFixed(1)} KB • {doc.type_mime}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => viewDocument(doc)}
                        className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                        title="Voir le document"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => downloadDocument(doc)}
                        className="p-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                        title="Télécharger le document"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 p-6 bg-gray-50 rounded-xl">
            <div className="flex-1">
              <h4 className="text-lg font-semibold mb-2">Décision</h4>
              <p className="text-sm text-gray-600">
                {chauffeur.statut === 'PENDING' 
                  ? 'Approuvez ou refusez ce chauffeur après examen des documents'
                  : 'Ce chauffeur a déjà été traité'
                }
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => handleApprove()}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                disabled={chauffeur.statut !== 'PENDING' || loading}
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                Approuver
              </Button>
              <Button
                onClick={() => setShowRejectForm(true)}
                variant="outline"
                className="flex-1 border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50"
                disabled={chauffeur.statut !== 'PENDING'}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Refuser
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Formulaire de refus */}
      {false && ( // Temporairement désactivé pour contourner le bug
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Motif du refus</h3>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explique pourquoi vous refusez ce chauffeur..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <Button
                onClick={() => setShowRejectForm(false)}
                variant="outline"
                className="flex-1"
              >
                Annuler
              </Button>
              <Button
                onClick={handleReject}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                disabled={!rejectReason.trim() || loading}
              >
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Confirmer le refus
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
