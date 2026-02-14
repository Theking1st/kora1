import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

// Fonction pour générer un UUID valide
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export async function POST(request: NextRequest) {
  try {
    console.log('🚗 === GÉNÉRATION NOUVELLE COURSE ===');
    
    // Récupérer l'ID du chauffeur depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    // Décoder le token pour extraire l'ID du chauffeur
    let chauffeurId;
    try {
      const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
      console.log('🔓 Token décodé:', decodedToken);
      
      // Extraire l'ID (avant les deux-points)
      chauffeurId = decodedToken.split(':')[0];
      console.log('🆔 ID chauffeur extrait:', chauffeurId);
    } catch (error) {
      console.error('💥 Erreur décodage token:', error);
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    // Récupérer un client aléatoire
    const clientQuery = 'SELECT id, nom, prenom FROM users WHERE role = $1 ORDER BY RANDOM() LIMIT 1';
    const clientResult = await pool.query(clientQuery, ['client']);
    
    if (clientResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Aucun client trouvé'
      }, { status: 404 });
    }

    const client = clientResult.rows[0];
    console.log('👤 Client sélectionné:', client);

    // Coordonnées aléatoires pour Douala
    const doualaCoords = [
      { lat: 4.0483, lng: 9.7043 },  // Bonanjo
      { lat: 4.0485, lng: 9.7045 },  // Akwa
      { lat: 4.0480, lng: 9.7040 },  // Bali
      { lat: 4.0487, lng: 9.7047 },  // Deido
      { lat: 4.0482, lng: 9.7042 },  // New Bell
      { lat: 4.0486, lng: 9.7046 },  // Makepe
      { lat: 4.0488, lng: 9.7048 },  // Bepanda
      { lat: 4.0489, lng: 9.7049 },  // Bonapriso
    ];

    // Choisir des coordonnées aléatoires
    const depart = doualaCoords[Math.floor(Math.random() * doualaCoords.length)];
    const arrivee = doualaCoords[Math.floor(Math.random() * doualaCoords.length)];
    
    // Calculer la distance approximative (formule de Haversine simplifiée)
    const R = 6371; // Rayon de la Terre en km
    const dLat = (arrivee.lat - depart.lat) * Math.PI / 180;
    const dLng = (arrivee.lng - depart.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2);
    const c = Math.cos(dLat/2) * Math.cos(dLat/2);
    const distance = R * Math.sqrt(2 * (1 - c) * Math.cos(dLng/2)) * 1000; // en mètres

    // Calculer le prix (100 FCFA de base + 50 FCFA par km)
    const prix = Math.round(1000 + (distance / 1000) * 50);

    // Générer un UUID valide pour la course
    const courseId = generateUUID();
    console.log('🆔 UUID généré pour la course:', courseId);

    try {
      console.log('💾 Insertion nouvelle course...');
      
      const insertQuery = `
        INSERT INTO courses (id, client_id, chauffeur_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, adresse_depart, adresse_arrivee, prix_estime, prix_final, statut, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `;

      await pool.query(insertQuery, [
        courseId,
        client.id,
        chauffeurId,
        depart.lat, depart.lng,
        arrivee.lat, arrivee.lng,
        `Douala, ${['Bonanjo', 'Akwa', 'Bali', 'Deido', 'New Bell', 'Makepe', 'Bepanda', 'Bonapriso'][doualaCoords.indexOf(depart)]}`,
        `Douala, ${['Bonanjo', 'Akwa', 'Bali', 'Deido', 'New Bell', 'Makepe', 'Bepanda', 'Bonapriso'][doualaCoords.indexOf(arrivee)]}`,
        prix, // prix_estime
        prix, // prix_final
        'en_attente_acceptation',
        new Date().toISOString()
      ]);

      console.log('✅ Course générée avec succès:', {
        id: courseId,
        client: client,
        depart: depart,
        arrivee: arrivee,
        distance: Math.round(distance),
        prix: prix
      });

      const response = {
        success: true,
        message: 'Nouvelle course générée avec succès',
        course: {
          id: courseId,
          client: client,
          depart: depart,
          arrivee: arrivee,
          distance: Math.round(distance),
          prix: prix,
          statut: 'en_attente_acceptation'
        }
      };

      console.log('🎯 Réponse envoyée:', response);
      console.log('🔚 === FIN GÉNÉRATION COURSE ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur génération course:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la génération de la course'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('💥 Erreur serveur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}
