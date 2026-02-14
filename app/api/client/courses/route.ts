import { NextRequest, NextResponse } from 'next/server';
import pool from '../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    // Récupérer l'historique des courses du client
    const query = `
      SELECT 
        c.id,
        c.depart_lat,
        c.depart_lng,
        c.arrivee_lat,
        c.arrivee_lng,
        c.adresse_depart,
        c.adresse_arrivee,
        c.prix_estime,
        c.prix_final,
        c.statut,
        c.created_at,
        c.started_at,
        c.ended_at,
        c.note_client,
        u.nom as chauffeur_nom,
        u.prenom as chauffeur_prenom,
        u.photo_profil_url as chauffeur_photo,
        v.type as vehicule_type,
        v.plaque as vehicule_plaque
      FROM courses c
      LEFT JOIN users u ON u.id = c.chauffeur_id
      LEFT JOIN vehicules v ON v.id = c.vehicule_id
      WHERE c.client_id = $1
      ORDER BY c.created_at DESC
      LIMIT 20
    `;

    const result = await pool.query(query, [userId]);

    const courses = result.rows.map((row: any) => ({
      id: row.id,
      depart: {
        lat: parseFloat(row.depart_lat) || 0,
        lng: parseFloat(row.depart_lng) || 0,
        adresse: row.adresse_depart || ''
      },
      arrivee: {
        lat: parseFloat(row.arrivee_lat) || 0,
        lng: parseFloat(row.arrivee_lng) || 0,
        adresse: row.adresse_arrivee || ''
      },
      prix: row.prix_final || row.prix_estime || 0,
      statut: row.statut || 'en_attente',
      chauffeur: row.chauffeur_nom ? {
        nom: row.chauffeur_nom,
        prenom: row.chauffeur_prenom,
        photo_profil_url: row.chauffeur_photo,
        vehicule_type: row.vehicule_type,
        vehicule_plaque: row.vehicule_plaque
      } : null,
      note_client: row.note_client ? parseInt(row.note_client) : null,
      created_at: row.created_at,
      started_at: row.started_at,
      ended_at: row.ended_at
    }));

    return NextResponse.json({
      success: true,
      courses,
      total: courses.length
    });

  } catch (error: any) {
    console.error('Erreur historique courses:', error);
    return NextResponse.json(
      { error: `Erreur serveur: ${error.message || 'Erreur inconnue'}` },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      client_id,
      depart_lat,
      depart_lng,
      arrivee_lat,
      arrivee_lng,
      adresse_depart,
      adresse_arrivee,
      prix_estime,
      vehicule_type
    } = body;

    // Validation
    if (!client_id || !depart_lat || !depart_lng || !arrivee_lat || !arrivee_lng || !prix_estime) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    // Créer la course
    const result = await pool.query(
      `INSERT INTO courses 
       (client_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, 
        adresse_depart, adresse_arrivee, prix_estime, vehicule_type, statut)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'en_attente_acceptation')
       RETURNING id, created_at`,
      [client_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng,
       adresse_depart, adresse_arrivee, prix_estime, vehicule_type]
    );

    const course = result.rows[0];

    return NextResponse.json({
      success: true,
      course: {
        id: course.id,
        client_id,
        depart: { lat: parseFloat(depart_lat), lng: parseFloat(depart_lng), adresse: adresse_depart },
        arrivee: { lat: parseFloat(arrivee_lat), lng: parseFloat(arrivee_lng), adresse: adresse_arrivee },
        prix: prix_estime,
        vehicule_type,
        statut: 'en_attente_acceptation',
        created_at: course.created_at
      }
    });

  } catch (error: any) {
    console.error('Erreur création course:', error);
    return NextResponse.json(
      { error: `Erreur serveur: ${error.message || 'Erreur inconnue'}` },
      { status: 500 }
    );
  }
}
