import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    // Supprimer d'abord les enregistrements liés
    await pool.query('DELETE FROM documents WHERE chauffeur_id = $1', [userId]);
    await pool.query('DELETE FROM vehicules WHERE chauffeur_id = $1', [userId]);
    await pool.query('DELETE FROM courses WHERE client_id = $1 OR chauffeur_id = $1', [userId]);
    
    // Supprimer l'utilisateur
    await pool.query('DELETE FROM users WHERE id = $1', [userId]);

    return NextResponse.json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression' },
      { status: 500 }
    );
  }
}
