import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    const { telephone, password, currentPassword } = await request.json();

    if (!telephone || !password || !currentPassword) {
      return NextResponse.json({
        success: false,
        error: 'Tous les champs sont requis'
      }, { status: 400 });
    }

    // Récupérer l'admin depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Non autorisé'
      }, { status: 401 });
    }

    // Décoder le token pour obtenir l'ID admin
    let adminId;
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      adminId = decoded.split(':')[0];
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    try {
      // Vérifier les identifiants actuels de l'admin
      const currentAdmin = await pool.query(
        'SELECT * FROM users WHERE id = $1 AND role = $2',
        [adminId, 'admin']
      );

      if (currentAdmin.rows.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Administrateur non trouvé'
        }, { status: 404 });
      }

      const admin = currentAdmin.rows[0];

      // Vérifier le mot de passe actuel
      if (admin.password !== currentPassword) {
        return NextResponse.json({
          success: false,
          error: 'Mot de passe actuel incorrect'
        }, { status: 401 });
      }

      // Vérifier si le nouveau téléphone est déjà utilisé
      if (telephone !== admin.telephone) {
        // Nettoyer le téléphone pour la comparaison (supprimer les espaces)
        const cleanPhone = telephone.replace(/\s/g, '');
        const cleanCurrentPhone = admin.telephone.replace(/\s/g, '');
        
        if (cleanPhone !== cleanCurrentPhone) {
          const existingUser = await pool.query(
            'SELECT id FROM users WHERE REPLACE(telephone, \' \', \'\') = $1 AND id != $2',
            [cleanPhone, adminId]
          );

          if (existingUser.rows.length > 0) {
            return NextResponse.json({
              success: false,
              error: 'Ce numéro de téléphone est déjà utilisé'
            }, { status: 400 });
          }
        }
      }

      // Mettre à jour les identifiants
      await pool.query(
        'UPDATE users SET telephone = $1, password = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
        [telephone, password, adminId]
      );

      return NextResponse.json({
        success: true,
        message: 'Identifiants mis à jour avec succès'
      });

    } catch (error) {
      console.error('Erreur base de données:', error);
      
      // Fallback pour le mode développement
      if (adminId === 'admin_default') {
        return NextResponse.json({
          success: true,
          message: 'Identifiants mis à jour avec succès (mode démo)',
          warning: 'Modifications non persistées en mode démo'
        });
      }

      throw error;
    }

  } catch (error: any) {
    console.error('Erreur mise à jour identifiants:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    // Récupérer l'admin depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Non autorisé'
      }, { status: 401 });
    }

    // Décoder le token pour obtenir l'ID admin
    let adminId;
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      adminId = decoded.split(':')[0];
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    try {
      // Récupérer les informations actuelles de l'admin
      const result = await pool.query(
        'SELECT id, nom, prenom, telephone, email FROM users WHERE id = $1 AND role = $2',
        [adminId, 'admin']
      );

      if (result.rows.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Administrateur non trouvé'
        }, { status: 404 });
      }

      const admin = result.rows[0];

      return NextResponse.json({
        success: true,
        admin: {
          id: admin.id,
          nom: admin.nom,
          prenom: admin.prenom,
          telephone: admin.telephone,
          email: admin.email
        },
        isDefaultAdmin: adminId === 'admin_default'
      });

    } catch (error) {
      console.error('Erreur récupération infos admin:', error);
      
      // Fallback pour le mode développement
      if (adminId === 'admin_default') {
        return NextResponse.json({
          success: true,
          admin: {
            id: 'admin_default',
            nom: 'Administrateur',
            prenom: 'KoraGo',
            telephone: '+2250700000000',
            email: 'admin@korago.com'
          },
          isDefaultAdmin: true,
          warning: 'Mode démo - identifiants par défaut'
        });
      }

      throw error;
    }

  } catch (error: any) {
    console.error('Erreur récupération admin:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}
