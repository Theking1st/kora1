import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function POST(request: NextRequest) {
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

    const { course_id } = await request.json();

    if (!course_id) {
      return NextResponse.json({
        success: false,
        error: 'ID de course manquant'
      }, { status: 400 });
    }

    // Vérifier que la course existe et est en attente
    const courseQuery = `
      SELECT id, client_id, chauffeur_id, statut
      FROM courses 
      WHERE id = $1 AND statut = 'en_attente_acceptation'
    `;
    
    const courseResult = await pool.query(courseQuery, [course_id]);
    
    if (courseResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Course non disponible'
      }, { status: 404 });
    }

    // Mettre à jour la course
    const updateQuery = `
      UPDATE courses 
      SET chauffeur_id = $1, 
          statut = 'acceptee',
          started_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;
    
    await pool.query(updateQuery, [userId, course_id]);

    // Notifier le client (simulation)
    console.log(`🔔 Course ${course_id} acceptée par le chauffeur ${userId}`);

    return NextResponse.json({
      success: true,
      message: 'Course acceptée avec succès'
    });

  } catch (error: any) {
    console.error('Erreur acceptation course:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    }, { status: 500 });
  }
}
