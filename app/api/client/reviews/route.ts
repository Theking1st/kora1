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

    const query = `
      SELECT 
        r.id, r.course_id, r.note, r.commentaire, r.date_creation,
        c.date_course, c.adresse_depart, c.adresse_arrivee,
        u.nom as chauffeur_nom, u.prenom as chauffeur_prenom,
        v.type as vehicule_type
      FROM reviews r
      LEFT JOIN courses c ON c.id = r.course_id
      LEFT JOIN users u ON u.id = r.chauffeur_id
      LEFT JOIN vehicules v ON v.chauffeur_id = r.chauffeur_id
      WHERE r.client_id = $1
      ORDER BY r.date_creation DESC
    `;

    const result = await pool.query(query, [userId]);

    return NextResponse.json({
      success: true,
      reviews: result.rows
    });

  } catch (error: any) {
    console.error('Erreur chargement avis:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
