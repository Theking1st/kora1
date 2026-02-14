'use client';

import { useState, useCallback } from 'react';
import { 
  GoogleMap, 
  useJsApiLoader, 
  Marker, 
  DirectionsService,
  DirectionsRenderer,
  Autocomplete
} from '@react-google-maps/api';
import { Position, Chauffeur } from '../types';

// Configuration Google Maps - REMPLACEZ AVEC VOTRE CLÉ API
const GOOGLE_MAPS_API_KEY = 'VOTRE_CLÉ_API_GOOGLE_MAPS_ICI';

const mapContainerStyle = {
  width: '100%',
  height: '100vh',
};

const center = {
  lat: 6.1319, // Coordonnées Abidjan (exemple pour l'Afrique)
  lng: -1.2129,
};

const libraries: ('places' | 'geometry' | 'drawing')[] = ['places'];

interface MapComponentProps {
  userPosition: Position | null;
  chauffeurs: Chauffeur[];
  destination: Position | null;
  onDestinationSelect: (place: google.maps.places.PlaceResult) => void;
  onMapClick?: (event: google.maps.MapMouseEvent) => void;
}

const MapComponent: React.FC<MapComponentProps> = ({
  userPosition,
  chauffeurs,
  destination,
  onDestinationSelect,
  onMapClick,
}) => {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const onLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const onAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
    setAutocomplete(autocomplete);
  }, []);

  const onPlaceChanged = useCallback(() => {
    if (autocomplete) {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        onDestinationSelect(place);
      }
    }
  }, [autocomplete, onDestinationSelect]);

  const directionsCallback = useCallback((response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && response) {
      setDirections(response);
    } else {
      console.error('Directions request failed:', status);
    }
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement de la carte...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen">
      {/* Barre de recherche superposée */}
      <div className="absolute top-4 left-4 right-4 z-10 bg-white rounded-lg shadow-lg p-3">
        <Autocomplete
          onLoad={onAutocompleteLoad}
          onPlaceChanged={onPlaceChanged}
        >
          <input
            type="text"
            placeholder="Où allez-vous ?"
            className="w-full px-4 py-3 text-gray-700 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </Autocomplete>
      </div>

      {/* Google Map */}
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={userPosition ? { lat: userPosition.lat, lng: userPosition.lng } : center}
        zoom={15}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={onMapClick}
        options={{
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        }}
      >
        {/* Marqueur utilisateur */}
        {userPosition && (
          <Marker
            position={{ lat: userPosition.lat, lng: userPosition.lng }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#3B82F6',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }}
            title="Votre position"
          />
        )}

        {/* Marqueurs des chauffeurs */}
        {chauffeurs.map((chauffeur) => (
          <Marker
            key={chauffeur.id}
            position={{ lat: chauffeur.position.lat, lng: chauffeur.position.lng }}
            icon={{
              url: chauffeur.vehicule.type === 'taxi' 
                ? '🚗' 
                : '🏍️',
              scaledSize: new google.maps.Size(30, 30),
            }}
            title={`${chauffeur.nom} - ${chauffeur.vehicule.plaque}`}
          />
        ))}

        {/* Marqueur destination */}
        {destination && (
          <Marker
            position={{ lat: destination.lat, lng: destination.lng }}
            icon={{
              path: google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
              scale: 8,
              fillColor: '#EF4444',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }}
            title="Destination"
          />
        )}

        {/* Service et Renderer pour les directions */}
        {userPosition && destination && (
          <>
            <DirectionsService
              options={{
                destination: { lat: destination.lat, lng: destination.lng },
                origin: { lat: userPosition.lat, lng: userPosition.lng },
                travelMode: google.maps.TravelMode.DRIVING,
              }}
              callback={directionsCallback}
            />
            {directions && (
              <DirectionsRenderer
                options={{
                  directions: directions,
                  suppressMarkers: true,
                  polylineOptions: {
                    strokeColor: '#3B82F6',
                    strokeWeight: 4,
                    strokeOpacity: 0.7,
                  },
                }}
              />
            )}
          </>
        )}
      </GoogleMap>
    </div>
  );
};

export default MapComponent;
