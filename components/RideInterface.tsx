'use client';

import { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Clock, 
  Users, 
  Star, 
  Phone, 
  AlertTriangle,
  CreditCard,
  CheckCircle,
  Menu,
  User,
  History
} from 'lucide-react';
import { Course, Chauffeur, EtatCourse } from '../types';

interface RideInterfaceProps {
  course: Course | null;
  etatCourse: EtatCourse;
  chauffeur: Chauffeur | null;
  onCommander: (options: { covoiturage: boolean; programme: boolean }) => void;
  onAnnuler: () => void;
  onTerminerCourse: (note: number) => void;
  onMenuClick: () => void;
}

const RideInterface: React.FC<RideInterfaceProps> = ({
  course,
  etatCourse,
  chauffeur,
  onCommander,
  onAnnuler,
  onTerminerCourse,
  onMenuClick,
}) => {
  const [covoiturage, setCovoiturage] = useState(false);
  const [programme, setProgramme] = useState(false);
  const [note, setNote] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);

  // Calcul du prix avec réduction pour covoiturage
  const calculerPrix = (prixBase: number) => {
    return covoiturage ? Math.round(prixBase * 0.7) : prixBase;
  };

  // Rendu de l'interface selon l'état
  const renderInterface = () => {
    switch (etatCourse) {
      case 'recherche':
        return renderRecherche();
      case 'estimation':
        return renderEstimation();
      case 'confirmation':
        return renderConfirmation();
      case 'recherche_chauffeur':
        return renderRechercheChauffeur();
      case 'en_cours':
        return renderCourseEnCours();
      case 'terminee':
        return renderTerminaison();
      default:
        return renderRecherche();
    }
  };

  const renderRecherche = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6 max-h-[50vh] overflow-y-auto">
      {/* Header avec menu */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Kora</h2>
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
      </div>

      {/* Message de bienvenue */}
      <div className="text-center py-8">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-10 h-10 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Bonjour ! Où allez-vous ?
        </h3>
        <p className="text-gray-600">
          Entrez votre destination pour commencer votre course
        </p>
      </div>

      {/* Options rapides */}
      <div className="grid grid-cols-2 gap-3 mt-6">
        <button className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
          <Home className="w-6 h-6 text-gray-700 mb-2" />
          <p className="text-sm text-gray-700">Domicile</p>
        </button>
        <button className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
          <Briefcase className="w-6 h-6 text-gray-700 mb-2" />
          <p className="text-sm text-gray-700">Travail</p>
        </button>
      </div>
    </div>
  );

  const renderEstimation = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6">
      <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6"></div>
      
      {/* Informations du trajet */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Détails du trajet</h3>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
            <p className="text-gray-700 flex-1">{course?.depart.adresse}</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-red-600 rounded-full"></div>
            <p className="text-gray-700 flex-1">{course?.arrivee.adresse}</p>
          </div>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-4 mb-6">
        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
          <div className="flex items-center space-x-3">
            <Users className="w-5 h-5 text-gray-700" />
            <div>
              <p className="font-medium text-gray-800">Covoiturage</p>
              <p className="text-sm text-gray-600">Économisez 30%</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={covoiturage}
            onChange={(e) => setCovoiturage(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>

        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-gray-700" />
            <div>
              <p className="font-medium text-gray-800">Programmer</p>
              <p className="text-sm text-gray-600">Pour plus tard</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={programme}
            onChange={(e) => setProgramme(e.target.checked)}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
      </div>

      {/* Prix et bouton */}
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-600">Prix estimé</span>
          <span className="text-2xl font-bold text-gray-800">
            {course ? calculerPrix(course.prix) : 0} FCFA
          </span>
        </div>
        <button
          onClick={() => onCommander({ covoiturage, programme })}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
        >
          Commander
        </button>
      </div>
    </div>
  );

  const renderConfirmation = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6">
      <div className="text-center py-8">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Course confirmée !
        </h3>
        <p className="text-gray-600">
          Votre chauffeur arrive dans environ 3 minutes
        </p>
      </div>
    </div>
  );

  const renderRechercheChauffeur = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6">
      <div className="text-center py-8">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          Recherche chauffeur...
        </h3>
        <p className="text-gray-600">
          Nous trouvons le chauffeur le plus proche
        </p>
      </div>
      
      <button
        onClick={onAnnuler}
        className="w-full py-3 text-red-600 font-medium hover:bg-red-50 rounded-lg transition-colors"
      >
        Annuler
      </button>
    </div>
  );

  const renderCourseEnCours = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6">
      {/* Infos chauffeur */}
      <div className="flex items-center space-x-4 mb-6">
        <img
          src={chauffeur?.photo_profil_url || '/default-avatar.png'}
          alt={chauffeur?.nom}
          className="w-16 h-16 rounded-full object-cover"
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800">{chauffeur?.nom}</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span>{chauffeur?.note_moyenne}</span>
            <span>•</span>
            <span>{chauffeur?.vehicule.plaque}</span>
          </div>
          <p className="text-sm text-gray-600">
            {chauffeur?.vehicule.modele} - {chauffeur?.vehicule.couleur}
          </p>
        </div>
        <button className="p-3 bg-green-100 rounded-lg hover:bg-green-200 transition-colors">
          <Phone className="w-5 h-5 text-green-700" />
        </button>
      </div>

      {/* Statut du trajet */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4">
        <p className="text-sm text-gray-600 mb-1">Course en cours</p>
        <p className="font-medium text-gray-800">
          Destination : {course?.arrivee.adresse}
        </p>
      </div>

      {/* Bouton SOS */}
      <button className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center space-x-2">
        <AlertTriangle className="w-5 h-5" />
        <span>SOS</span>
      </button>
    </div>
  );

  const renderTerminaison = () => (
    <div className="bg-white rounded-t-3xl shadow-2xl p-6">
      <div className="text-center py-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          Course terminée !
        </h3>
        
        {/* Notation */}
        <div className="mb-6">
          <p className="text-gray-600 mb-3">Notez votre course</p>
          <div className="flex justify-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setNote(star)}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                className="transition-colors"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= (hoveredStar || note)
                      ? 'text-yellow-500 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Prix et paiement */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-gray-600">Prix de la course</span>
            <span className="text-xl font-bold text-gray-800">
              {course?.prix} FCFA
            </span>
          </div>
          <div className="bg-white rounded-lg p-8 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gray-200 rounded-lg mx-auto mb-2 flex items-center justify-center">
                <CreditCard className="w-12 h-12 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600">QR Code de paiement</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => note > 0 && onTerminerCourse(note)}
          disabled={note === 0}
          className={`w-full py-3 rounded-xl font-semibold transition-colors ${
            note > 0
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {note > 0 ? 'Terminer' : 'Veuillez noter la course'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 z-20">
      {renderInterface()}
    </div>
  );
};

// Icônes manquantes
const Home = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const Briefcase = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export default RideInterface;
