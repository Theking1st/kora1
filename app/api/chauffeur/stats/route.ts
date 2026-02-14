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

    // Statistiques du jour
    const todayQuery = `
      SELECT 
        COUNT(*) as courses_today,
        COALESCE(SUM(prix_final), 0) as revenus_today,
        COALESCE(AVG(note_client), 0) as note_moyenne_today
      FROM courses 
      WHERE chauffeur_id = $1 
        AND DATE(created_at) = CURRENT_DATE
        AND statut = 'terminee'
    `;
    
    const todayResult = await pool.query(todayQuery, [userId]);
    const todayStats = todayResult.rows[0];

    // Statistiques de la semaine
    const weekQuery = `
      SELECT 
        COUNT(*) as courses_week,
        COALESCE(SUM(prix_final), 0) as revenus_week
      FROM courses 
      WHERE chauffeur_id = $1 
        AND created_at >= DATE_TRUNC('week', CURRENT_DATE)
        AND statut = 'terminee'
    `;
    
    const weekResult = await pool.query(weekQuery, [userId]);
    const weekStats = weekResult.rows[0];

    return NextResponse.json({
      success: true,
      stats: {
        aujourd_hui: {
          courses: parseInt(todayStats.courses_today) || 0,
          revenus: parseInt(todayStats.revenus_today) || 0,
          note_moyenne: parseFloat(todayStats.note_moyenne_today) || 0
        },
        cette_semaine: {
          courses: parseInt(weekStats.courses_week) || 0,
          revenus: parseInt(weekStats.revenus_week) || 0
        }
      }
    });

  } catch (error: any) {
    console.error('Erreur statistiques chauffeur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    }, { status: 500 });
  }
}
