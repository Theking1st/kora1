import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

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
    console.log('🚗 === CRÉATION COURSE CLIENT AVEC CHAUFFEUR ===');
    
    const body = await request.json();
    const { 
      client_id, 
      chauffeur_id, 
      depart_lat, 
      depart_lng, 
      arrivee_lat, 
      arrivee_lng, 
      adresse_depart, 
      adresse_arrivee, 
      prix_final 
    } = body;

    console.log('📋 Données reçues:', body);
    console.log('🔍 Validation des champs:');
    console.log('  - client_id:', client_id);
    console.log('  - chauffeur_id:', chauffeur_id);
    console.log('  - depart_lat:', depart_lat);
    console.log('  - depart_lng:', depart_lng);
    console.log('  - arrivee_lat:', arrivee_lat);
    console.log('  - arrivee_lng:', arrivee_lng);
    console.log('  - adresse_depart:', adresse_depart);
    console.log('  - adresse_arrivee:', adresse_arrivee);
    console.log('  - prix_final:', prix_final);

    // Validation simple avec logs détaillés
    const missingFields = [];
    if (!client_id) missingFields.push('client_id');
    if (!chauffeur_id) missingFields.push('chauffeur_id');
    if (!depart_lat) missingFields.push('depart_lat');
    if (!depart_lng) missingFields.push('depart_lng');
    if (!arrivee_lat) missingFields.push('arrivee_lat');
    if (!arrivee_lng) missingFields.push('arrivee_lng');
    if (!adresse_depart) missingFields.push('adresse_depart');
    if (!adresse_arrivee) missingFields.push('adresse_arrivee');
    if (!prix_final) missingFields.push('prix_final');

    if (missingFields.length > 0) {
      console.log('❌ Champs manquants:', missingFields);
      return NextResponse.json({
        success: false,
        error: `Champs manquants: ${missingFields.join(', ')}`
      }, { status: 400 });
    }

    // Générer un UUID valide pour la course
    const courseId = generateUUID();
    console.log('🆔 UUID généré pour la course:', courseId);

    try {
      console.log('💾 Insertion nouvelle course...');
      
      // Requête INSERT avec prix_estime
      const insertQuery = `
        INSERT INTO courses (id, client_id, chauffeur_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, adresse_depart, adresse_arrivee, prix_estime, prix_final, statut, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'en_attente_acceptation', CURRENT_TIMESTAMP)
        RETURNING id, created_at
      `;

      const result = await pool.query(insertQuery, [
        courseId,
        client_id,
        chauffeur_id,
        depart_lat, depart_lng,
        arrivee_lat, arrivee_lng,
        adresse_depart,
        adresse_arrivee,
        prix_final, // prix_estime = prix_final
        prix_final
      ]);

      console.log('✅ Course créée avec succès:', {
        id: courseId,
        client_id,
        chauffeur_id,
        prix_final,
        statut: 'en_attente_acceptation'
      });

      const response = {
        success: true,
        message: 'Course créée avec succès',
        course: {
          id: courseId,
          client_id,
          chauffeur_id,
          depart: {
            lat: depart_lat,
            lng: depart_lng,
            adresse: adresse_depart
          },
          arrivee: {
            lat: arrivee_lat,
            lng: arrivee_lng,
            adresse: adresse_arrivee
          },
          prix_final,
          statut: 'en_attente_acceptation',
          created_at: result.rows[0].created_at
        }
      };

      console.log('🎯 Réponse envoyée:', response);

      return NextResponse.json(response);

    } catch (error: any) {
      console.error('💥 Erreur création course:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la création de la course: ' + error.message
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur serveur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur: ' + error.message
    }, { status: 500 });
  }
}
