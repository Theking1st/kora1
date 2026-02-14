import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    // Test simple de connexion
    const result = await pool.query('SELECT NOW() as current_time, version() as postgres_version');
    
    // Compter les utilisateurs par rôle
    const rolesResult = await pool.query(`
      SELECT role, COUNT(*) as count 
      FROM users 
      WHERE role IS NOT NULL 
      GROUP BY role
    `);

    // Compter les chauffeurs vérifiés (vue chauffeur_stats)
    const chauffeursResult = await pool.query(`
      SELECT COUNT(*) as count 
      FROM chauffeur_stats
    `);

    // Vérifier les tables principales
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
        AND table_name IN ('users', 'vehicules', 'courses', 'positions', 'avis', 'documents')
      ORDER BY table_name
    `);

    return NextResponse.json({
      success: true,
      message: '✅ KoraGo connecté à PostgreSQL',
      connection: {
        current_time: result.rows[0].current_time,
        postgres_version: result.rows[0].postgres_version,
        database: 'kora_db'
      },
      data: {
        tables_count: tablesResult.rows.length,
        tables: tablesResult.rows.map(row => row.table_name),
        users_by_role: rolesResult.rows,
        chauffeurs_verifies: parseInt(chauffeursResult.rows[0].count),
        database_structure: 'kora_optimized',
        status: 'connected'
      }
    });

  } catch (error) {
    console.error('❌ Erreur de connexion PostgreSQL:', error);
    return NextResponse.json({
      success: false,
      message: '❌ Erreur de connexion à PostgreSQL',
      error: (error as Error).message,
      status: 'disconnected'
    }, { status: 500 });
  }
}
