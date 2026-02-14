import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('📊 Récupération des statistiques depuis la base de données PostgreSQL');
    
    // Statistiques des utilisateurs par rôle
    console.log('📝 Requête SQL pour les statistiques utilisateurs...');
    const usersStats = await pool.query(`
      SELECT role, COUNT(*) as count, verified
      FROM users 
      GROUP BY role, verified
      ORDER BY role, verified DESC
    `);
    console.log('📊 Résultat statistiques utilisateurs:', usersStats.rows);

    // Calculer les statistiques détaillées
    const totalClients = usersStats.rows.find(r => r.role === 'client' && r.verified)?.count || 0;
    const totalChauffeurs = usersStats.rows.filter(r => r.role === 'chauffeur').reduce((sum, r) => sum + parseInt(r.count), 0);
    const chauffeursEnAttente = usersStats.rows.find(r => r.role === 'chauffeur' && !r.verified)?.count || 0;
    const totalAdmins = usersStats.rows.find(r => r.role === 'admin' && r.verified)?.count || 0;

    console.log('📈 Statistiques calculées:', {
      total_clients: totalClients,
      total_chauffeurs: totalChauffeurs,
      chauffeurs_en_attente: chauffeursEnAttente,
      total_admins: totalAdmins
    });

    // Statistiques des courses
    let coursesToday = 0;
    let totalCourses = 0;
    
    try {
      console.log('📝 Requête SQL pour les statistiques courses...');
      const coursesStats = await pool.query(`
        SELECT 
          COUNT(*) as total_courses,
          COUNT(*) FILTER (WHERE statut = 'terminee') as completed_courses,
          COUNT(*) FILTER (WHERE statut = 'en_cours') as active_courses,
          COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) as today_courses
        FROM courses
      `);
      
      coursesToday = parseInt(coursesStats.rows[0]?.today_courses || 0);
      totalCourses = parseInt(coursesStats.rows[0]?.total_courses || 0);
      console.log('📊 Statistiques courses:', coursesStats.rows);
    } catch (error: any) {
      console.log('⚠️ Table courses non trouvée, utilisation de valeurs par défaut');
      console.log('📋 Détails erreur courses:', (error as Error).message);
      coursesToday = 0;
      totalCourses = 0;
    }

    const stats = {
      total_clients: parseInt(totalClients),
      total_chauffeurs: totalChauffeurs,
      chauffeurs_en_attente: chauffeursEnAttente,
      total_admins: parseInt(totalAdmins),
      courses_today: coursesToday,
      total_courses: totalCourses
    };

    console.log('✅ Statistiques finales récupérées depuis PostgreSQL:', stats);

    return NextResponse.json({
      success: true,
      stats: stats,
      source: 'postgresql'
    });

  } catch (error: any) {
    console.error('❌ Erreur critique lors de la récupération des statistiques admin:', error);
    console.error('📋 Détails de l\'erreur:', {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    
    // En cas d'erreur critique, on retourne une erreur 500
    return NextResponse.json({
      success: false,
      error: 'Erreur base de données: ' + error.message,
      details: {
        message: error.message,
        code: error.code
      },
      stats: {
        total_clients: 0,
        total_chauffeurs: 0,
        chauffeurs_en_attente: 0,
        total_admins: 0,
        courses_today: 0,
        total_courses: 0
      },
      source: 'postgresql_error'
    }, { status: 500 });
  }
}
