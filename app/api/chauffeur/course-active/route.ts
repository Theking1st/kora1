import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    // Décoder le token pour obtenir l'ID utilisateur
    let userId;
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      userId = decoded.split(':')[0];
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    // Rechercher une course active pour ce chauffeur
    const courseQuery = `
      SELECT 
        c.id,
        c.client_id,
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
        u.nom as client_nom,
        u.prenom as client_prenom,
        u.photo_profil_url as client_photo,
        COALESCE(c.prix_final, c.prix_estime) as prix
      FROM courses c
      JOIN users u ON u.id = c.client_id
      WHERE c.chauffeur_id = $1 
        AND c.statut IN ('acceptee', 'en_cours')
      ORDER BY c.created_at DESC
      LIMIT 1
    `;
    
    const courseResult = await pool.query(courseQuery, [userId]);
    
    if (courseResult.rows.length === 0) {
      return NextResponse.json({
        success: true,
        course: null
      });
    }

    const course = courseResult.rows[0];
    
    // Calculer la distance (approximation)
    const distance = Math.abs(course.arrivee_lat - course.depart_lat) + 
                   Math.abs(course.arrivee_lng - course.depart_lng);

    return NextResponse.json({
      success: true,
      course: {
        id: course.id,
        client_nom: course.client_nom,
        client_prenom: course.client_prenom,
        client_photo: course.client_photo,
        client_note: 4.5, // À calculer depuis la table avis
        depart_lat: course.depart_lat,
        depart_lng: course.depart_lng,
        arrivee_lat: course.arrivee_lat,
        arrivee_lng: course.arrivee_lng,
        adresse_depart: course.adresse_depart || 'Point de départ',
        adresse_arrivee: course.adresse_arrivee || 'Destination',
        prix: parseInt(course.prix),
        distance: Math.round(distance * 100), // Conversion approximative
        statut: course.statut,
        created_at: course.created_at
      }
    });

  } catch (error: any) {
    console.error('Erreur course active:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    }, { status: 500 });
  }
}
