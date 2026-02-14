<<<<<<< HEAD
# Kora - Application VTC pour l'Afrique

Application de transport VTC (type Uber/Yango) adaptée pour le marché africain, développée avec Next.js 14, TypeScript et Google Maps API.

## 🚀 Fonctionnalités

- **Carte Interactive**: Affichage de la position utilisateur et des chauffeurs disponibles
- **Recherche avec Autocomplete**: Google Places Autocomplete pour les destinations
- **Estimation de Prix**: Calcul automatique du trajet avec options de covoiturage
- **Simulation Complete**: Flux complet de commande de course
- **Design Mobile-First**: Interface responsive optimisée pour mobile
- **Géolocalisation**: Détection automatique de la position utilisateur

## 🛠️ Stack Technique

- **Framework**: Next.js 14 (App Router)
- **Langage**: TypeScript
- **Styling**: Tailwind CSS
- **Maps**: Google Maps API (@react-google-maps/api)
- **Icônes**: Lucide React

## 📦 Installation

1. **Installer les dépendances**:
```bash
npm install @react-google-maps/api lucide-react
```

2. **Configurer Google Maps API**:
   - Créez un compte Google Cloud Platform
   - Activez les APIs : Maps JavaScript API, Places API
   - Générez votre clé API

3. **Configurer la clé API**:
   - Ouvrez le fichier `components/Map.tsx`
   - Remplacez `VOTRE_CLÉ_API_GOOGLE_MAPS_ICI` par votre clé API

```typescript
const GOOGLE_MAPS_API_KEY = 'VOTRE_CLÉ_API_GOOGLE_MAPS_ICI';
```

## 🚀 Démarrage

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 📱 Utilisation

1. **Recherche**: Entrez votre destination dans la barre de recherche
2. **Options**: Choisissez le covoiturage (-30%) ou programmez votre course
3. **Commande**: Cliquez sur "Commander" pour lancer la recherche
4. **Suivi**: Suivez l'arrivée de votre chauffeur en temps réel
5. **Paiement**: Notez votre course et finalisez le paiement

## 🏗️ Structure du Projet

```
├── app/
│   └── page.tsx              # Page principale avec logique d'état
├── components/
│   ├── Map.tsx               # Composant Google Maps
│   └── RideInterface.tsx     # Interface utilisateur (Bottom Sheet)
├── types.ts                  # Types TypeScript
└── README.md
```

## 🔄 Flux de Course

L'application simule le flux complet :

1. **Recherche** → Sélection destination
2. **Estimation** → Affichage prix et options
3. **Recherche Chauffeur** → 3 secondes de simulation
4. **En Cours** → Affichage infos chauffeur (10 secondes)
5. **Terminée** → Notation et paiement

## 🎨 Design

- **Mobile-First**: Optimisé pour les écrans mobiles
- **Bottom Sheet**: Interface superposée type Uber
- **Colors**: Palette moderne avec contraste élevé
- **Animations**: Transitions fluides et états de chargement

## 🔧 Personnalisation

### Coordonnées par défaut
Modifiez les coordonnées dans `app/page.tsx`:
```typescript
const mockUserPosition: Position = {
  lat: 6.1319,  // Ex: Abidjan
  lng: -1.2129,
  adresse: 'Plateau, Abidjan, Côte d\'Ivoire',
};
```

### Données mockées
Les chauffeurs et prix sont simulés. Remplacez-les par vos appels API réels.

## 🚨 Déploiement

1. Configurez les variables d'environnement pour la clé API
2. Build avec `npm run build`
3. Déployez sur Vercel, Netlify ou votre plateforme préférée

---

**Développé pour le hackathon Kora 🌍**
=======
# KORA
KORA est une plateforme mobile-first conçue pour moderniser le transport urbain informel en Afrique en apportant transparence, sécurité et confiance aux trajets en taxi et moto.
>>>>>>> 4f9c04e6ab8d769a9d802779636bea99a91d958f
