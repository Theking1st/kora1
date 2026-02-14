import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Récupération des chauffeurs en attente depuis la base de données PostgreSQL');
    
    // Requête SQL pour les chauffeurs en attente avec leurs documents
    const query = `
      SELECT 
        u.id, 
        u.nom, 
        u.prenom, 
        u.email, 
        u.telephone, 
        u.photo_profil_url,
        u.created_at,
        CASE 
          WHEN u.verified = false THEN 'PENDING'
          ELSE 'APPROVED'
        END as statut
      FROM users u
      WHERE u.role = 'chauffeur' 
        AND u.verified = false
      ORDER BY u.created_at DESC
    `;

    console.log('📝 Exécution de la requête SQL principale:', query);
    const result = await pool.query(query);
    console.log('📊 Résultat brut de la base de données:', result.rows);
    
    const chauffeurs = await Promise.all(result.rows.map(async (row: any, index: number) => {
      console.log(`👤 Traitement chauffeur ${index + 1}:`, {
        id: row.id,
        nom: row.nom,
        prenom: row.prenom,
        email: row.email,
        telephone: row.telephone,
        statut: row.statut,
        created_at: row.created_at
      });
      
      // Récupérer les documents du chauffeur
      let documents = [];
      try {
        console.log(`📄 Recherche des documents pour le chauffeur ${row.id}...`);
        console.log(`🔍 ID du chauffeur: ${row.id}, Type: ${typeof row.id}`);
        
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
        
        console.log(`📝 Requête SQL documents: ${documentsQuery}`);
        console.log(`📋 Paramètre: ${row.id}`);
        
        const documentsResult = await pool.query(documentsQuery, [row.id]);
        console.log(`📋 ${documentsResult.rows.length} documents trouvés pour ${row.nom} ${row.prenom}`);
        console.log('📄 Détails bruts des documents:', JSON.stringify(documentsResult.rows, null, 2));
        
        if (documentsResult.rows.length === 0) {
          console.log(`⚠️ Aucun document trouvé pour le chauffeur ${row.id}`);
        }
        
        documents = documentsResult.rows.map((doc: any, index: number) => {
          console.log(`🔄 Traitement document ${index + 1}:`, {
            id: doc.id,
            user_id: doc.user_id,
            type: doc.type,
            file_url: doc.file_url,
            file_name: doc.file_name,
            status: doc.status
          });
          
          const processedDoc = {
            id: doc.id,
            chauffeur_id: doc.user_id,
            type_document: doc.type,
            nom_fichier: doc.file_name || doc.file_url,
            contenu: `/api/files/${doc.file_url}`, // URL complète vers l'API de fichiers
            type_mime: 'image/jpeg', // Détection simplifiée
            taille: doc.file_size || 0,
            date_upload: new Date(doc.uploaded_at),
            statut: doc.status
          };
          
          console.log(`✅ Document traité ${index + 1}:`, processedDoc);
          return processedDoc;
        });
        
        // Vérifier si les documents ont du contenu
        documents.forEach((doc, index) => {
          console.log(`📄 Document final ${index + 1}: ${doc.type_document} - ${doc.nom_fichier} - URL: ${doc.contenu ? 'Présent' : 'Manquant'} - Statut: ${doc.statut}`);
        });
        
      } catch (docError: any) {
        console.error(`❌ Erreur critique lors de la récupération des documents pour ${row.id}:`, (docError as Error).message);
        console.error('📋 Stack trace complet:', (docError as Error).stack);
        
        // Ne PAS créer de documents de démonstration, retourner une erreur
        throw new Error(`Impossible de récupérer les documents: ${(docError as Error).message}`);
      }
      
      return {
        id: row.id,
        nom: row.nom || '',
        prenom: row.prenom || '',
        email: row.email || '',
        telephone: row.telephone || '',
        photo_profil_url: row.photo_profil_url,
        statut: row.statut || 'PENDING',
        raison_refus: null,
        date_validation: null,
        created_at: new Date(row.created_at),
        documents: documents,
        vehicule_info: {
          marque: 'Non spécifié',
          modele: 'Non spécifié',
          annee: new Date().getFullYear(),
          couleur: 'Non spécifié',
          plaque: 'Non spécifié',
          type_vehicule: 'Non spécifié'
        }
      };
    }));

    console.log(`✅ ${chauffeurs.length} chauffeurs en attente récupérés depuis PostgreSQL`);
    console.log('📋 Liste des chauffeurs avec documents:', chauffeurs.map(c => ({ 
      id: c.id, 
      nom: c.nom, 
      prenom: c.prenom, 
      statut: c.statut,
      documents_count: c.documents.length 
    })));

    return NextResponse.json({
      success: true,
      chauffeurs,
      total: chauffeurs.length,
      source: 'postgresql'
    });

  } catch (error: any) {
    console.error('❌ Erreur critique lors de la récupération des chauffeurs en attente:', error);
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
      chauffeurs: [],
      total: 0,
      source: 'postgresql_error'
    }, { status: 500 });
  }
}
