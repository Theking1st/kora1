import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';
import { readdir, stat } from 'fs/promises';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Vérification des fichiers stockés...');
    
    // Obtenir les documents depuis la base de données
    const documentsQuery = `
      SELECT 
        id,
        user_id,
        type,
        file_url,
        file_name,
        file_size,
        status,
        uploaded_at
      FROM documents 
      LIMIT 10
    `;
    
    const documentsResult = await pool.query(documentsQuery);
    
    // Vérifier si les fichiers existent dans le système de fichiers
    const fileChecks = [];
    const possiblePaths = [
      'public/uploads',
      'uploads',
      'public/files',
      'files',
      './uploads',
      './public/uploads'
    ];
    
    for (const doc of documentsResult.rows) {
      const fileName = doc.file_url || doc.file_name;
      
      if (fileName) {
        for (const basePath of possiblePaths) {
          try {
            const fullPath = path.join(process.cwd(), basePath, fileName);
            const stats = await stat(fullPath);
            
            fileChecks.push({
              document_id: doc.id,
              file_name: fileName,
              base_path: basePath,
              full_path: fullPath,
              exists: true,
              size: stats.size,
              modified: stats.mtime
            });
            break; // Sortir dès qu'on trouve le fichier
          } catch (error) {
            // Le fichier n'existe pas dans ce chemin
            continue;
          }
        }
        
        // Si on n'a pas trouvé le fichier, l'ajouter comme inexistant
        if (!fileChecks.find(fc => fc.document_id === doc.id)) {
          fileChecks.push({
            document_id: doc.id,
            file_name: fileName,
            base_path: 'non trouvé',
            full_path: 'non trouvé',
            exists: false,
            size: 0,
            modified: null
          });
        }
      }
    }
    
    // Vérifier les répertoires d'upload
    const uploadDirs = [];
    for (const basePath of possiblePaths) {
      try {
        const fullPath = path.join(process.cwd(), basePath);
        const stats = await stat(fullPath);
        if (stats.isDirectory()) {
          const files = await readdir(fullPath);
          uploadDirs.push({
            path: basePath,
            full_path: fullPath,
            exists: true,
            file_count: files.length,
            files: files.slice(0, 10) // Premiers 10 fichiers
          });
        }
      } catch (error) {
        uploadDirs.push({
          path: basePath,
          full_path: path.join(process.cwd(), basePath),
          exists: false,
          error: (error as Error).message
        });
      }
    }
    
    return NextResponse.json({
      success: true,
      documents: documentsResult.rows,
      file_checks: fileChecks,
      upload_directories: uploadDirs,
      message: 'Vérification des fichiers terminée'
    });
    
  } catch (error: any) {
    console.error('❌ Erreur lors de la vérification des fichiers:', error);
    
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
