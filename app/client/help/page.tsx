'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, HelpCircle, Search, ChevronDown, ChevronUp, Video, BookOpen, MessageCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

interface FAQ {
  id: string;
  question: string;
  reponse: string;
  categorie: string;
}

interface Tutoriel {
  id: string;
  titre: string;
  description: string;
  duree: string;
  url: string;
  vignette: string;
}

export default function ClientHelp() {
  const router = useRouter();
  const { theme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('toutes');

  const faqs: FAQ[] = [
    {
      id: '1',
      question: 'Comment réserver une course ?',
      reponse: 'Pour réserver une course, ouvrez l\'application, entrez votre adresse de destination, choisissez votre type de véhicule (taxi, moto ou covoiturage), confirmez le prix estimé et attendez qu\'un chauffeur accepte votre course.',
      categorie: 'reservation'
    },
    {
      id: '2',
      question: 'Comment payer ma course ?',
      reponse: 'Vous pouvez payer par plusieurs moyens : carte bancaire, mobile money (Orange, MTN, Moov) ou espèces. Ajoutez votre moyen de paiement préféré dans les paramètres avant de réserver.',
      categorie: 'paiement'
    },
    {
      id: '3',
      question: 'Puis-je annuler une course ?',
      reponse: 'Oui, vous pouvez annuler une course avant que le chauffeur ne soit en route. Des frais d\'annulation peuvent s\'appliquer si vous annulez après que le chauffeur a accepté la course.',
      categorie: 'annulation'
    },
    {
      id: '4',
      question: 'Comment noter mon chauffeur ?',
      reponse: 'Après chaque course terminée, vous recevrez une notification pour noter votre chauffeur. Vous pouvez donner une note de 1 à 5 étoiles et laisser un commentaire sur votre expérience.',
      categorie: 'notation'
    },
    {
      id: '5',
      question: 'Que faire en cas de problème avec une course ?',
      reponse: 'En cas de problème, contactez immédiatement notre support client via le chat, par téléphone au +237 69 91 23 456 ou créez un ticket de support dans la section "Support" de l\'application.',
      categorie: 'support'
    },
    {
      id: '6',
      question: 'Comment fonctionne le covoiturage ?',
      reponse: 'Le covoiturage vous permet de partager une course avec d\'autres passagers ayant un trajet similaire. Le prix est réduit de 30% par rapport à une course individuelle.',
      categorie: 'covoiturage'
    },
    {
      id: '7',
      question: 'Mes informations sont-elles sécurisées ?',
      reponse: 'Oui, toutes vos données personnelles sont cryptées et protégées conformément au RGPD. Nous ne partageons jamais vos informations avec des tiers sans votre consentement.',
      categorie: 'securite'
    },
    {
      id: '8',
      question: 'Comment devenir chauffeur KoraGo ?',
      reponse: 'Pour devenir chauffeur, téléchargez l\'application KoraGo Chauffeur, créez un compte et suivez la procédure de vérification. Vous aurez besoin de votre permis, carte grise et autres documents.',
      categorie: 'chauffeur'
    }
  ];

  const tutoriels: Tutoriel[] = [
    {
      id: '1',
      titre: 'Réserver votre première course',
      description: 'Apprenez à réserver une course étape par étape',
      duree: '3 min',
      url: '#',
      vignette: '🚗'
    },
    {
      id: '2',
      titre: 'Configurer votre moyen de paiement',
      description: 'Ajoutez et gérez vos méthodes de paiement',
      duree: '2 min',
      url: '#',
      vignette: '💳'
    },
    {
      id: '3',
      titre: 'Utiliser le covoiturage',
      description: 'Découvrez comment économiser avec le covoiturage',
      duree: '4 min',
      url: '#',
      vignette: '👥'
    },
    {
      id: '4',
      titre: 'Noter et donner votre avis',
      description: 'Comment noter votre chauffeur et laisser un commentaire',
      duree: '1 min',
      url: '#',
      vignette: '⭐'
    }
  ];

  const categories = [
    { value: 'toutes', label: 'Toutes' },
    { value: 'reservation', label: 'Réservation' },
    { value: 'paiement', label: 'Paiement' },
    { value: 'annulation', label: 'Annulation' },
    { value: 'notation', label: 'Notation' },
    { value: 'support', label: 'Support' },
    { value: 'covoiturage', label: 'Covoiturage' },
    { value: 'securite', label: 'Sécurité' },
    { value: 'chauffeur', label: 'Chauffeur' }
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.reponse.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'toutes' || faq.categorie === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-lg border-b ${
        theme === 'dark' ? 'bg-black/90 border-gray-800' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.back()}
              className={`p-2 rounded-lg ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Button
              onClick={() => window.open('https://wa.me/237695961093', '_blank')}
              className={`p-4 rounded-xl flex flex-col items-center space-y-2 ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <MessageSquare className="w-6 h-6 text-green-500" />
              <span className="font-medium">WhatsApp</span>
              <span className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                +237 69 59 61 093
              </span>
            </Button>
            <div>
              <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Centre d'aide
              </h1>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                FAQ et tutoriels
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className={`relative rounded-xl border ${
          theme === 'dark' 
            ? 'bg-gray-900 border-gray-800' 
            : 'bg-white border-gray-200'
        }`}>
          <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher dans l'aide..."
            className={`w-full pl-12 pr-4 py-4 rounded-xl bg-transparent ${
              theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
            }`}
          />
        </div>
      </div>

      {/* Filtres de catégorie */}
      <div className="max-w-4xl mx-auto px-4 pb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.value
                  ? 'bg-amber-500 text-white'
                  : theme === 'dark'
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tutoriels */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <h3 className={`text-lg font-semibold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Tutoriels vidéo
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {tutoriels.map((tutoriel) => (
            <div
              key={tutoriel.id}
              className={`rounded-xl border p-4 transition-all hover:shadow-lg cursor-pointer ${
                theme === 'dark' 
                  ? 'bg-gray-900/90 border-gray-800 hover:bg-gray-900' 
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className={`w-16 h-16 rounded-lg flex items-center justify-center text-2xl ${
                  theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
                }`}>
                  {tutoriel.vignette}
                </div>
                <div className="flex-1">
                  <h4 className={`font-semibold mb-1 ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {tutoriel.titre}
                  </h4>
                  <p className={`text-sm mb-2 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {tutoriel.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {tutoriel.duree}
                    </span>
                    <Button size="sm" className="px-3 py-1 text-xs bg-amber-500 hover:bg-amber-600 text-white">
                      <Video className="w-3 h-3 mr-1" />
                      Regarder
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <h3 className={`text-lg font-semibold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Questions fréquentes
        </h3>

        {filteredFAQs.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-900/50 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <HelpCircle className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-lg font-medium mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Aucun résultat trouvé
            </h3>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Essayez d'autres mots-clés ou contactez notre support
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFAQs.map((faq) => (
              <div
                key={faq.id}
                className={`rounded-2xl border overflow-hidden transition-all ${
                  theme === 'dark' 
                    ? 'bg-gray-900/90 border-gray-800' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className={`w-full p-4 text-left flex items-center justify-between transition-colors ${
                    theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <HelpCircle className={`w-5 h-5 ${
                      theme === 'dark' ? 'text-amber-400' : 'text-amber-600'
                    }`} />
                    <h4 className={`font-medium ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {faq.question}
                    </h4>
                  </div>
                  {expandedFAQ === faq.id ? (
                    <ChevronUp className={`w-5 h-5 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                  ) : (
                    <ChevronDown className={`w-5 h-5 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                  )}
                </button>
                
                {expandedFAQ === faq.id && (
                  <div className={`px-4 pb-4 border-t ${
                    theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
                  }`}>
                    <p className={`text-sm leading-relaxed ${
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {faq.reponse}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact support */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <div className={`rounded-2xl border p-6 text-center ${
          theme === 'dark' 
            ? 'bg-gray-900/90 border-gray-800' 
            : 'bg-white border-gray-200'
        }`}>
          <MessageCircle className={`w-12 h-12 mx-auto mb-4 text-amber-500`} />
          <h3 className={`text-lg font-semibold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Vous ne trouvez pas votre réponse ?
          </h3>
          <p className={`text-sm mb-4 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>
            Notre support client est disponible 24/7 pour vous aider
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => router.push('/client/support')}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              Contacter le support
            </Button>
            <Button
              onClick={() => window.location.href = 'tel:+237695961093'}
              className={`${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              Appeler
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
