import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      clientId, 
      departLat, 
      departLng, 
      departAdresse,
      arriveeLat, 
      arriveeLng, 
      arriveeAdresse,
      prix,
      vehiculeType 
    } = body;

    // Validation
    if (!clientId || !departLat || !departLng || !arriveeLat || !arriveeLng || !prix || !vehiculeType) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      );
    }

    // Créer la course (table courses avec références à users)
    const query = `
      INSERT INTO courses (
        client_id, 
        depart_lat, 
        depart_lng, 
        depart_adresse,
        arrivee_lat, 
        arrivee_lng, 
        arrivee_adresse,
        prix, 
        vehicule_type, 
        statut
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'en_attente')
      RETURNING *;
    `;

    const result = await pool.query(query, [
      clientId,
      departLat,
      departLng,
      departAdresse,
      arriveeLat,
      arriveeLng,
      arriveeAdresse,
      prix,
      vehiculeType
    ]);

    const course = result.rows[0];

    return NextResponse.json({
      success: true,
      data: {
        id: course.id,
        client_id: course.client_id,
        prix: course.prix,
        vehicule_type: course.vehicule_type,
        statut: course.statut,
        created_at: course.created_at
      }
    });

  } catch (error) {
    console.error('Erreur création course:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
