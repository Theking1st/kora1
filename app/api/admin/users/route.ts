import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('👥 Récupération des utilisateurs depuis la base de données PostgreSQL');
    
    // Requête SQL pour tous les utilisateurs (sans jointure chauffeurs)
    const query = `
      SELECT 
        u.id, 
        u.nom, 
        u.prenom, 
        u.telephone, 
        u.email, 
        u.role, 
        u.verified, 
        u.created_at,
        u.photo_profil_url
      FROM users u
      ORDER BY u.created_at DESC
    `;

    console.log('📝 Exécution de la requête SQL users:', query);
    const result = await pool.query(query);
    console.log('📊 Résultat brut de la base de données users:', result.rows);

    const users = result.rows.map((row: any, index: number) => {
      console.log(`👤 Traitement utilisateur ${index + 1}:`, {
        id: row.id,
        nom: row.nom,
        prenom: row.prenom,
        email: row.email,
        role: row.role,
        verified: row.verified
      });
      
      return {
        id: row.id,
        nom: row.nom || '',
        prenom: row.prenom || '',
        telephone: row.telephone || '',
        email: row.email || '',
        role: row.role || '',
        verified: row.verified || false,
        created_at: new Date(row.created_at),
        last_login: null,
        photo_profil_url: row.photo_profil_url,
        chauffeur_statut: row.role === 'chauffeur' ? 'PENDING' : null,
        chauffeur_validation: null
      };
    });

    console.log(`✅ ${users.length} utilisateurs récupérés depuis PostgreSQL`);
    console.log('📋 Liste des utilisateurs:', users.map(u => ({ id: u.id, nom: u.nom, prenom: u.prenom, role: u.role, verified: u.verified })));

    return NextResponse.json({
      success: true,
      users: users,
      total: users.length,
      source: 'postgresql'
    });

  } catch (error: any) {
    console.error('❌ Erreur critique lors de la récupération des utilisateurs:', error);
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
      users: [],
      total: 0,
      source: 'postgresql_error'
    }, { status: 500 });
  }
}
