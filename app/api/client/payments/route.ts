import { NextRequest, NextResponse } from 'next/server';
import pool from '../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    const query = `
      SELECT 
        id, type, name, last4, provider, is_default, created_at
      FROM payment_methods
      WHERE user_id = $1
      ORDER BY is_default DESC, created_at DESC
    `;

    const result = await pool.query(query, [userId]);

    return NextResponse.json({
      success: true,
      paymentMethods: result.rows
    });

  } catch (error: any) {
    console.error('Erreur chargement paiements:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, type, name, last4, provider } = body;

    if (!userId || !type || !name) {
      return NextResponse.json(
        { error: 'Champs requis manquants' },
        { status: 400 }
      );
    }

    const query = `
      INSERT INTO payment_methods (user_id, type, name, last4, provider, is_default, created_at)
      VALUES ($1, $2, $3, $4, $5, false, NOW())
      RETURNING *
    `;

    const result = await pool.query(query, [userId, type, name, last4, provider]);

    return NextResponse.json({
      success: true,
      paymentMethod: result.rows[0]
    });

  } catch (error: any) {
    console.error('Erreur création paiement:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
