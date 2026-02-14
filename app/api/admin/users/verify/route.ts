import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/api-db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, verified } = body;

    if (!userId || typeof verified !== 'boolean') {
      return NextResponse.json(
        { error: 'Paramètres invalides' },
        { status: 400 }
      );
    }

    // Mettre à jour le statut de vérification
    await pool.query(
      'UPDATE users SET verified = $1 WHERE id = $2',
      [verified, userId]
    );

    return NextResponse.json({
      success: true,
      message: verified ? 'Utilisateur vérifié avec succès' : 'Utilisateur suspendu'
    });

  } catch (error) {
    console.error('Erreur vérification utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    );
  }
}
