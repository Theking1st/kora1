import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/api-db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extraire les données textuelles
    const nom = formData.get('nom') as string;
    const prenom = formData.get('prenom') as string;
    const telephone = formData.get('telephone') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    
    // Extraire les fichiers
    const photoFile = formData.get('photo') as File;

    // Validation
    if (!nom || !prenom || !telephone || !email || !password) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE telephone = $1 OR email = $2',
      [telephone, email]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Un utilisateur avec ce téléphone ou email existe déjà' },
        { status: 400 }
      );
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Commencer une transaction
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Créer l'utilisateur client (vérifié par défaut)
      const userResult = await client.query(
        `INSERT INTO users (role, nom, prenom, telephone, email, photo_profil_url, verified) 
         VALUES ('client', $1, $2, $3, $4, $5, true) 
         RETURNING id, nom, prenom, telephone, email, role, created_at`,
        [nom, prenom, telephone, email, photoFile ? 'uploaded' : null]
      );

      const userId = userResult.rows[0].id;

      // Créer le document photo de profil si uploadé
      if (photoFile) {
        const fileName = `photo_profil_${Date.now()}_${photoFile.name}`;
        
        await client.query(
          `INSERT INTO documents (user_id, type, file_url, status) 
             VALUES ($1, $2, $3, 'valide')`,
          [userId, 'photo_profil', fileName]
        );
      }

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: 'Compte client créé avec succès',
        data: {
          id: userId,
          nom: userResult.rows[0].nom,
          prenom: userResult.rows[0].prenom,
          telephone: userResult.rows[0].telephone,
          email: userResult.rows[0].email,
          role: userResult.rows[0].role,
          created_at: userResult.rows[0].created_at
        }
      });

    } catch (error: any) {
      await client.query('ROLLBACK');
      console.error('Erreur détaillée:', error);
      return NextResponse.json(
        { error: `Erreur lors de l'inscription: ${error.message || 'Erreur inconnue'}` },
        { status: 500 }
      );
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Erreur inscription client:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'inscription' },
      { status: 500 }
    );
  }
}
