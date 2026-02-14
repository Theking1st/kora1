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
        id, sujet, message, statut, date_creation, date_resolution, reponse
      FROM support_tickets
      WHERE client_id = $1
      ORDER BY date_creation DESC
    `;

    const result = await pool.query(query, [userId]);

    return NextResponse.json({
      success: true,
      tickets: result.rows
    });

  } catch (error: any) {
    console.error('Erreur chargement tickets:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, sujet, message } = body;

    if (!userId || !sujet || !message) {
      return NextResponse.json(
        { error: 'Champs requis manquants' },
        { status: 400 }
      );
    }

    const query = `
      INSERT INTO support_tickets (client_id, sujet, message, statut, date_creation)
      VALUES ($1, $2, $3, 'ouvert', NOW())
      RETURNING *
    `;

    const result = await pool.query(query, [userId, sujet, message]);

    return NextResponse.json({
      success: true,
      ticket: result.rows[0]
    });

  } catch (error: any) {
    console.error('Erreur création ticket:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
