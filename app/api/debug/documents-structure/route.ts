import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Vérification de la structure de la table documents...');
    
    // Vérifier si la table existe
    const tableExistsQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'documents'
      ) as exists;
    `;
    
    const tableResult = await pool.query(tableExistsQuery);
    const tableExists = tableResult.rows[0].exists;
    
    if (!tableExists) {
      return NextResponse.json({
        success: false,
        error: 'La table documents n\'existe pas',
        suggestion: 'Créez la table documents avec les colonnes appropriées'
      });
    }
    
    // Obtenir la structure de la table
    const structureQuery = `
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'documents'
      ORDER BY ordinal_position;
    `;
    
    const structureResult = await pool.query(structureQuery);
    
    // Obtenir quelques exemples de données
    let sampleData = [];
    try {
      const sampleQuery = `
        SELECT * FROM documents LIMIT 3;
      `;
      const sampleResult = await pool.query(sampleQuery);
      sampleData = sampleResult.rows;
    } catch (sampleError) {
      console.log('⚠️ Impossible d\'obtenir des exemples de données:', sampleError);
    }
    
    return NextResponse.json({
      success: true,
      table_exists: tableExists,
      columns: structureResult.rows,
      sample_data: sampleData,
      message: 'Structure de la table documents récupérée avec succès'
    });
    
  } catch (error: any) {
    console.error('❌ Erreur lors de la vérification de la table documents:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message,
      details: {
        message: error.message,
        code: error.code
      }
    }, { status: 500 });
  }
}
