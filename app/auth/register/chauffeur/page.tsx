'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../../../components/ui/Button';
import { useTheme } from '../../../../hooks/useTheme';
import { Car, ArrowRight, Eye, EyeOff, Upload, Camera, FileText, Shield, Check } from 'lucide-react';

interface ChauffeurFormData {
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  password: string;
  confirmPassword: string;
  photo_profil_url: string;
  vehicule_type: 'taxi' | 'moto' | 'covoiturage' | '';
  vehicule_plaque: string;
  vehicule_modele: string;
  vehicule_couleur: string;
  permis_url: string;
  cni_url: string;
  assurance_url: string;
  carte_grise_url: string;
}

export default function ChauffeurRegisterPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  
  // États pour les fichiers uploadés
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [permisFile, setPermisFile] = useState<File | null>(null);
  const [permisPreview, setPermisPreview] = useState<string>('');
  const [cniFile, setCniFile] = useState<File | null>(null);
  const [cniPreview, setCniPreview] = useState<string>('');
  const [assuranceFile, setAssuranceFile] = useState<File | null>(null);
  const [assurancePreview, setAssurancePreview] = useState<string>('');
  const [carteGriseFile, setCarteGriseFile] = useState<File | null>(null);
  const [carteGrisePreview, setCarteGrisePreview] = useState<string>('');

  const [formData, setFormData] = useState<ChauffeurFormData>({
    nom: '',
    prenom: '',
    telephone: '',
    email: '',
    password: '',
    confirmPassword: '',
    photo_profil_url: '',
    vehicule_type: 'taxi',
    vehicule_plaque: '',
    vehicule_modele: '',
    vehicule_couleur: '',
    permis_url: '',
    cni_url: '',
    assurance_url: '',
    carte_grise_url: ''
  });

  const validateStep = (step: number) => {
    const newErrors: Partial<ChauffeurFormData> = {};

    if (step === 1) {
      if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
      if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
      if (!formData.telephone.trim()) {
        newErrors.telephone = 'Le numéro de téléphone est requis';
      } else if (!/^(\+237)?[2368]\d{8}$/.test(formData.telephone.replace(/\s/g, ''))) {
        newErrors.telephone = 'Format invalide (ex: +237 6XX XXX XXX)';
      }
      if (!formData.email.trim()) {
        newErrors.email = 'L\'email est requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Format d\'email invalide';
      }
      if (!formData.password) newErrors.password = 'Le mot de passe est requis';
      else if (formData.password.length < 8) newErrors.password = 'Minimum 8 caractères';
      if (!formData.confirmPassword) newErrors.confirmPassword = 'La confirmation est requise';
      else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    if (step === 2) {
      if (!formData.vehicule_type) {
        setErrors(prev => ({ ...prev, vehicule_type: 'Le type de véhicule est requis' } as any));
      }
      if (!formData.vehicule_plaque.trim()) {
        setErrors(prev => ({ ...prev, vehicule_plaque: 'La plaque d\'immatriculation est requise' }));
      }
      if (!formData.vehicule_modele.trim()) {
        setErrors(prev => ({ ...prev, vehicule_modele: 'Le modèle du véhicule est requis' }));
      }
      if (!formData.vehicule_couleur.trim()) {
        setErrors(prev => ({ ...prev, vehicule_couleur: 'La couleur du véhicule est requise' }));
      }
    }

    if (step === 3) {
      if (!permisFile) newErrors.permis_url = 'Le permis de conduire est requis';
      if (!cniFile) newErrors.cni_url = 'La pièce d\'identité est requise';
      if (!assuranceFile) newErrors.assurance_url = 'L\'attestation d\'assurance est requise';
      if (!carteGriseFile) newErrors.carte_grise_url = 'La carte grise est requise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (file: File) => void, previewSetter: (preview: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      setter(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        previewSetter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSubmitError('');

    try {
      // Envoyer en JSON au lieu de FormData
      const response = await fetch('/api/auth/register/chauffeur', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: formData.nom,
          prenom: formData.prenom,
          email: formData.email,
          telephone: formData.telephone,
          password: formData.password,
          password_confirm: formData.confirmPassword
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Stocker le token et rediriger vers la page d'attente
        localStorage.setItem('token', data.token);
        router.push('/chauffeur/en-attente');
      } else {
        setSubmitError(data.error || 'Erreur lors de l\'inscription');
      }
    } catch (error) {
      setSubmitError('Erreur de connexion au serveur');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof ChauffeurFormData]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Background avec thème émeraude pour chauffeur */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-black to-emerald-900/20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(16,185,129,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.05),transparent_50%)]"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-20 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-green-300/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-6 py-12">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mb-6 relative">
              <div className="absolute inset-0 bg-emerald-400/20 rounded-3xl blur-xl animate-pulse"></div>
              <div className="relative w-20 h-20 mx-auto bg-gradient-to-br from-emerald-400 via-emerald-500 to-emerald-600 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-all duration-500 hover:shadow-emerald-500/25">
                <Car className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
              Inscription Chauffeur
            </h1>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-12 h-px bg-emerald-400"></div>
              <p className="text-lg text-emerald-300 font-light tracking-wider">
                Rejoignez notre réseau
              </p>
              <div className="w-12 h-px bg-emerald-400"></div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-emerald-300">Étape {currentStep} sur 3</span>
              <span className="text-sm text-gray-400">
                {currentStep === 1 ? 'Informations personnelles' : 
                 currentStep === 2 ? 'Informations véhicule' : 'Documents'}
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Formulaire */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-emerald-500/30 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Étape 1: Informations personnelles */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  {/* Photo de profil */}
                  <div className="text-center">
                    <div className="relative inline-block">
                      {photoPreview ? (
                        <img 
                          src={photoPreview} 
                          alt="Photo de profil" 
                          className="w-24 h-24 rounded-full object-cover border-4 border-emerald-400/30"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-emerald-400/20 border-4 border-emerald-400/30 flex items-center justify-center">
                          <Camera className="w-8 h-8 text-emerald-400" />
                        </div>
                      )}
                      <label className="absolute bottom-0 right-0 bg-emerald-500 text-white p-2 rounded-full cursor-pointer hover:bg-emerald-600 transition-colors">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, setPhotoFile, setPhotoPreview)}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <p className="text-sm text-gray-400 mt-2">Photo de profil (optionnel)</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Nom
                      </label>
                      <input
                        type="text"
                        name="nom"
                        value={formData.nom}
                        onChange={handleInputChange}
                        placeholder="Votre nom"
                        className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                          errors.nom ? 'border-red-500' : 'border-emerald-400/30'
                        }`}
                      />
                      {errors.nom && (
                        <p className="mt-1 text-sm text-red-400">{errors.nom}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Prénom
                      </label>
                      <input
                        type="text"
                        name="prenom"
                        value={formData.prenom}
                        onChange={handleInputChange}
                        placeholder="Votre prénom"
                        className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                          errors.prenom ? 'border-red-500' : 'border-emerald-400/30'
                        }`}
                      />
                      {errors.prenom && (
                        <p className="mt-1 text-sm text-red-400">{errors.prenom}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Numéro de téléphone
                    </label>
                    <input
                      type="tel"
                      name="telephone"
                      value={formData.telephone}
                      onChange={handleInputChange}
                      placeholder="+237 6XX XXX XXX"
                      className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                        errors.telephone ? 'border-red-500' : 'border-emerald-400/30'
                      }`}
                    />
                    {errors.telephone && (
                      <p className="mt-1 text-sm text-red-400">{errors.telephone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="votre@email.com"
                      className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                        errors.email ? 'border-red-500' : 'border-emerald-400/30'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Mot de passe
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          className={`w-full px-4 py-3 pr-12 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                            errors.password ? 'border-red-500' : 'border-emerald-400/30'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-300"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Confirmer le mot de passe
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          className={`w-full px-4 py-3 pr-12 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                            errors.confirmPassword ? 'border-red-500' : 'border-emerald-400/30'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-300"
                        >
                          {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleNext}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                    >
                      Suivant
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Étape 2: Informations véhicule */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Type de véhicule
                    </label>
                    <select
                      name="vehicule_type"
                      value={formData.vehicule_type}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                        errors.vehicule_type ? 'border-red-500' : 'border-emerald-400/30'
                      }`}
                    >
                      <option value="">Sélectionnez le type</option>
                      <option value="taxi">Taxi</option>
                      <option value="moto">Moto</option>
                      <option value="covoiturage">Covoiturage</option>
                    </select>
                    {errors.vehicule_type && (
                      <p className="mt-1 text-sm text-red-400">{errors.vehicule_type}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Plaque d'immatriculation
                      </label>
                      <input
                        type="text"
                        name="vehicule_plaque"
                        value={formData.vehicule_plaque}
                        onChange={handleInputChange}
                        placeholder="CE-123-AB"
                        className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                          errors.vehicule_plaque ? 'border-red-500' : 'border-emerald-400/30'
                        }`}
                      />
                      {errors.vehicule_plaque && (
                        <p className="mt-1 text-sm text-red-400">{errors.vehicule_plaque}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Modèle du véhicule
                      </label>
                      <input
                        type="text"
                        name="vehicule_modele"
                        value={formData.vehicule_modele}
                        onChange={handleInputChange}
                        placeholder="Toyota Camry"
                        className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                          errors.vehicule_modele ? 'border-red-500' : 'border-emerald-400/30'
                        }`}
                      />
                      {errors.vehicule_modele && (
                        <p className="mt-1 text-sm text-red-400">{errors.vehicule_modele}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-emerald-300 mb-2">
                      Couleur du véhicule
                    </label>
                    <input
                      type="text"
                      name="vehicule_couleur"
                      value={formData.vehicule_couleur}
                      onChange={handleInputChange}
                      placeholder="Noir"
                      className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                        errors.vehicule_couleur ? 'border-red-500' : 'border-emerald-400/30'
                      }`}
                    />
                    {errors.vehicule_couleur && (
                      <p className="mt-1 text-sm text-red-400">{errors.vehicule_couleur}</p>
                    )}
                  </div>

                  <div className="flex justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      className="border-emerald-400/50 text-emerald-300 hover:bg-emerald-400/10"
                    >
                      Précédent
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleNext}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                    >
                      Suivant
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Étape 3: Documents */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-emerald-300 mb-2">
                      <Shield className="w-6 h-6 inline mr-2" />
                      Documents requis
                    </h3>
                    <p className="text-gray-400 text-sm">
                      Veuillez télécharger les documents suivants pour valider votre inscription
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Permis de conduire */}
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Permis de conduire
                      </label>
                      <div className="relative">
                        {permisPreview ? (
                          <div className="relative">
                            <img 
                              src={permisPreview} 
                              alt="Permis de conduire" 
                              className="w-full h-32 object-cover rounded-lg border-2 border-emerald-400/30"
                            />
                            <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded">
                              <Check className="w-3 h-3" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-32 bg-emerald-400/10 border-2 border-dashed border-emerald-400/30 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <Upload className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                              <p className="text-sm text-emerald-400">Cliquez pour uploader</p>
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, setPermisFile, setPermisPreview)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      {errors.permis_url && (
                        <p className="mt-1 text-sm text-red-400">{errors.permis_url}</p>
                      )}
                    </div>

                    {/* CNI */}
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Pièce d'identité
                      </label>
                      <div className="relative">
                        {cniPreview ? (
                          <div className="relative">
                            <img 
                              src={cniPreview} 
                              alt="Pièce d'identité" 
                              className="w-full h-32 object-cover rounded-lg border-2 border-emerald-400/30"
                            />
                            <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded">
                              <Check className="w-3 h-3" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-32 bg-emerald-400/10 border-2 border-dashed border-emerald-400/30 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <FileText className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                              <p className="text-sm text-emerald-400">Cliquez pour uploader</p>
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, setCniFile, setCniPreview)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      {errors.cni_url && (
                        <p className="mt-1 text-sm text-red-400">{errors.cni_url}</p>
                      )}
                    </div>

                    {/* Assurance */}
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Attestation d'assurance
                      </label>
                      <div className="relative">
                        {assurancePreview ? (
                          <div className="relative">
                            <img 
                              src={assurancePreview} 
                              alt="Attestation d'assurance" 
                              className="w-full h-32 object-cover rounded-lg border-2 border-emerald-400/30"
                            />
                            <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded">
                              <Check className="w-3 h-3" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-32 bg-emerald-400/10 border-2 border-dashed border-emerald-400/30 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <Shield className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                              <p className="text-sm text-emerald-400">Cliquez pour uploader</p>
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, setAssuranceFile, setAssurancePreview)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      {errors.assurance_url && (
                        <p className="mt-1 text-sm text-red-400">{errors.assurance_url}</p>
                      )}
                    </div>

                    {/* Carte grise */}
                    <div>
                      <label className="block text-sm font-medium text-emerald-300 mb-2">
                        Carte grise
                      </label>
                      <div className="relative">
                        {carteGrisePreview ? (
                          <div className="relative">
                            <img 
                              src={carteGrisePreview} 
                              alt="Carte grise" 
                              className="w-full h-32 object-cover rounded-lg border-2 border-emerald-400/30"
                            />
                            <div className="absolute top-2 right-2 bg-emerald-500 text-white p-1 rounded">
                              <Check className="w-3 h-3" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full h-32 bg-emerald-400/10 border-2 border-dashed border-emerald-400/30 rounded-lg flex items-center justify-center">
                            <div className="text-center">
                              <Car className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                              <p className="text-sm text-emerald-400">Cliquez pour uploader</p>
                            </div>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => handleFileUpload(e, setCarteGriseFile, setCarteGrisePreview)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      {errors.carte_grise_url && (
                        <p className="mt-1 text-sm text-red-400">{errors.carte_grise_url}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      className="border-emerald-400/50 text-emerald-300 hover:bg-emerald-400/10"
                    >
                      Précédent
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isLoading}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                    >
                      {isLoading ? 'Inscription...' : 'Soumettre l\'inscription'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Erreur de soumission */}
              {submitError && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm">
                  {submitError}
                </div>
              )}
            </form>
          </div>

          {/* Liens */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-gray-300">
              Déjà un compte ?{' '}
              <button
                onClick={() => router.push('/auth/login/chauffeur')}
                className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              >
                Se connecter
              </button>
            </p>
            <button
              onClick={() => router.push('/')}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              ← Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
