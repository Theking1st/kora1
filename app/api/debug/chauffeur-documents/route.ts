import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 DEBUG: Vérification directe des documents du chauffeur...');
    
    // ID du chauffeur Wilfried Paul
    const chauffeurId = '9d8d04ee-4183-4cb6-88b2-5815703f4f5c';
    
    console.log(`🔍 ID du chauffeur: ${chauffeurId}`);
    
    // Vérifier si le chauffeur existe
    const chauffeurQuery = `
      SELECT id, nom, prenom, role, verified 
      FROM users 
      WHERE id = $1 AND role = 'chauffeur'
    `;
    
    const chauffeurResult = await pool.query(chauffeurQuery, [chauffeurId]);
    console.log(`👤 Chauffeur trouvé: ${chauffeurResult.rows.length > 0 ? 'OUI' : 'NON'}`);
    
    if (chauffeurResult.rows.length > 0) {
      console.log('👤 Détails chauffeur:', chauffeurResult.rows[0]);
    }
    
    // Récupérer les documents
    const documentsQuery = `
      SELECT 
        id,
        user_id,
        type,
        file_url,
        file_name,
        file_size,
        status,
        uploaded_at,
        verification_comment
      FROM documents 
      WHERE user_id = $1
      ORDER BY uploaded_at DESC
    `;
    
    console.log(`📝 Requête documents: ${documentsQuery}`);
    console.log(`📋 Paramètre: ${chauffeurId}`);
    
    const documentsResult = await pool.query(documentsQuery, [chauffeurId]);
    console.log(`📋 Documents trouvés: ${documentsResult.rows.length}`);
    console.log('📄 Détails bruts:', JSON.stringify(documentsResult.rows, null, 2));
    
    // Traiter les documents
    const processedDocuments = documentsResult.rows.map((doc: any, index: number) => {
      const processed = {
        id: doc.id,
        chauffeur_id: doc.user_id,
        type_document: doc.type,
        nom_fichier: doc.file_name || doc.file_url,
        contenu: `/api/files/${doc.file_url}`,
        type_mime: 'image/jpeg',
        taille: doc.file_size || 0,
        date_upload: new Date(doc.uploaded_at),
        statut: doc.status
      };
      
      console.log(`✅ Document ${index + 1} traité:`, processed);
      return processed;
    });
    
    console.log(`🎯 Total documents traités: ${processedDocuments.length}`);
    
    return NextResponse.json({
      success: true,
      chauffeur: chauffeurResult.rows[0] || null,
      documents: processedDocuments,
      message: 'Debug terminé avec succès'
    });
    
  } catch (error: any) {
    console.error('❌ Erreur debug:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
