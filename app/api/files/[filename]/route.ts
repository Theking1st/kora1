import { NextRequest, NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const resolvedParams = await params;
    const filename = resolvedParams.filename;
    
    // Sécurité: vérifier que le filename ne contient pas de chemins malveillants
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json(
        { error: 'Nom de fichier invalide' },
        { status: 400 }
      );
    }
    
    // Chemin vers le fichier dans public/uploads
    const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
    
    try {
      // Vérifier si le fichier existe
      await stat(filePath);
      
      // Lire le fichier
      const fileBuffer = await readFile(filePath);
      
      // Détecter le type MIME basé sur l'extension
      const ext = filename.split('.').pop()?.toLowerCase();
      let mimeType = 'application/octet-stream';
      
      switch (ext) {
        case 'jpg':
        case 'jpeg':
          mimeType = 'image/jpeg';
          break;
        case 'png':
          mimeType = 'image/png';
          break;
        case 'gif':
          mimeType = 'image/gif';
          break;
        case 'pdf':
          mimeType = 'application/pdf';
          break;
        case 'doc':
        case 'docx':
          mimeType = 'application/msword';
          break;
        default:
          mimeType = 'application/octet-stream';
      }
      
      // Retourner le fichier
      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': mimeType,
          'Content-Disposition': `inline; filename="${filename}"`,
          'Cache-Control': 'public, max-age=3600', // Cache 1 heure
        },
      });
      
    } catch (fileError) {
      console.log(`Fichier non trouvé: ${filename}`);
      
      // Créer une image placeholder
      const placeholderSvg = `
        <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="#f3f4f6"/>
          <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#6b7280" font-family="Arial" font-size="16">
            Fichier non trouvé: ${filename}
          </text>
          <text x="50%" y="60%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-family="Arial" font-size="12">
            Le fichier n'existe pas dans public/uploads
          </text>
        </svg>
      `;
      
      return new NextResponse(placeholderSvg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'no-cache',
        },
      });
    }
    
  } catch (error: any) {
    console.error('Erreur lors de la lecture du fichier:', error);
    
    return NextResponse.json(
      { error: 'Erreur serveur', message: error.message },
      { status: 500 }
    );
  }
}
