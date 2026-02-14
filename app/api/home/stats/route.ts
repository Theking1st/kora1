import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/api-db';

export async function GET(request: NextRequest) {
  try {
    // Statistiques des utilisateurs par rôle
    const usersStats = await pool.query(`
      SELECT role, COUNT(*) as count, verified
      FROM users 
      GROUP BY role, verified
      ORDER BY role, verified DESC
    `);

    // Statistiques des chauffeurs
    const chauffeursStats = await pool.query(`
      SELECT 
        COUNT(*) as total_chauffeurs,
        COUNT(*) FILTER (WHERE verified = true) as verified_chauffeurs,
        COUNT(*) FILTER (WHERE verified = false) as pending_chauffeurs,
        COALESCE(AVG(note_moyenne), 0) as avg_note
      FROM users 
      WHERE role = 'chauffeur'
    `);

    // Statistiques des courses
    const coursesStats = await pool.query(`
      SELECT 
        COUNT(*) as total_courses,
        COUNT(*) FILTER (WHERE statut = 'terminee') as completed_courses,
        COUNT(*) FILTER (WHERE statut = 'en_cours') as active_courses,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) as today_courses
      FROM courses
    `);

    // Derniers utilisateurs inscrits
    const recentUsers = await pool.query(`
      SELECT nom, prenom, role, created_at, verified
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    // Véhicules par type
    const vehiculesStats = await pool.query(`
      SELECT type, COUNT(*) as count
      FROM vehicules
      GROUP BY type
    `);

    return NextResponse.json({
      success: true,
      data: {
        users: {
          by_role: usersStats.rows,
          total: usersStats.rows.reduce((sum, row) => sum + parseInt(row.count), 0)
        },
        chauffeurs: chauffeursStats.rows[0],
        courses: coursesStats.rows[0],
        recent_users: recentUsers.rows,
        vehicules: vehiculesStats.rows,
        last_updated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Erreur statistiques dashboard:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
}
