import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';
import { GPSPosition, calculateDistance, GPS_TRACKING_CONFIG } from '../../../../../types/course';

export async function PUT(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    console.log('📍 === MISE À JOUR POSITION CHAUFFEUR ===');
    
    const { courseId } = params;
    const { latitude, longitude, accuracy, heading, speed } = await request.json();
    
    console.log('📋 Position reçue:', { courseId, latitude, longitude, accuracy, heading, speed });

    if (!courseId || !latitude || !longitude) {
      return NextResponse.json({
        success: false,
        error: 'ID de course et coordonnées GPS requis'
      }, { status: 400 });
    }

    // Valider les coordonnées
    if (isNaN(latitude) || isNaN(longitude) || 
        latitude < -90 || latitude > 90 || 
        longitude < -180 || longitude > 180) {
      return NextResponse.json({
        success: false,
        error: 'Coordonnées GPS invalides'
      }, { status: 400 });
    }

    // Valider la vitesse si fournie
    if (speed !== undefined && (speed < GPS_TRACKING_CONFIG.MIN_SPEED_FOR_TRACKING || 
                               speed > GPS_TRACKING_CONFIG.MAX_SPEED_LIMIT)) {
      console.warn('⚠️ Vitesse anormale détectée:', speed);
    }

    // Récupérer la course actuelle
    const getCourseQuery = `
      SELECT 
        c.*,
        c.current_chauffeur_position,
        c.depart_lat,
        c.depart_lng,
        c.arrivee_lat,
        c.arrivee_lng,
        c.statut
      FROM courses c
      WHERE c.id = $1
    `;

    const courseResult = await pool.query(getCourseQuery, [courseId]);
    
    if (courseResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Course non trouvée'
      }, { status: 404 });
    }

    const course = courseResult.rows[0];

    // Vérifier que la course est dans un état qui permet le suivi
    const trackingAllowedStatuses = ['EN_ROUTE_PICKUP', 'ARRIVED', 'TRIP_STARTED'];
    if (!trackingAllowedStatuses.includes(course.statut)) {
      return NextResponse.json({
        success: false,
        error: `Suivi GPS non autorisé pour le statut: ${course.statut}`
      }, { status: 400 });
    }

    // Créer l'objet position
    const newPosition: GPSPosition = {
      lat: parseFloat(latitude),
      lng: parseFloat(longitude),
      timestamp: new Date(),
      accuracy: accuracy || 10,
      heading: heading,
      speed: speed
    };

    // Mettre à jour la position du chauffeur dans la course
    const updatePositionQuery = `
      UPDATE courses 
      SET current_chauffeur_position = $1::jsonb,
      updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING current_chauffeur_position, updated_at
    `;

    const updateResult = await pool.query(updatePositionQuery, [
      JSON.stringify(newPosition),
      courseId
    ]);

    // Calculer les distances si nécessaire
    let distanceToPickup = null;
    let distanceToDestination = null;
    let shouldTriggerStatusChange = false;
    let newStatus = null;

    // Distance vers le point de prise en charge
    if (course.statut === 'EN_ROUTE_PICKUP' && course.depart_lat && course.depart_lng) {
      const pickupPosition: GPSPosition = {
        lat: parseFloat(course.depart_lat),
        lng: parseFloat(course.depart_lng),
        timestamp: new Date()
      };
      
      distanceToPickup = calculateDistance(newPosition, pickupPosition);
      
      // Vérifier si le chauffeur est arrivé au point de prise en charge
      if (distanceToPickup <= GPS_TRACKING_CONFIG.ARRIVAL_THRESHOLD) {
        shouldTriggerStatusChange = true;
        newStatus = 'ARRIVED';
        console.log('🎯 Chauffeur arrivé au point de prise en charge');
      }
    }

    // Distance vers la destination
    if (course.statut === 'TRIP_STARTED' && course.arrivee_lat && course.arrivee_lng) {
      const destinationPosition: GPSPosition = {
        lat: parseFloat(course.arrivee_lat),
        lng: parseFloat(course.arrivee_lng),
        timestamp: new Date()
      };
      
      distanceToDestination = calculateDistance(newPosition, destinationPosition);
      
      // Vérifier si le trajet est terminé
      if (distanceToDestination <= GPS_TRACKING_CONFIG.ARRIVAL_THRESHOLD) {
        shouldTriggerStatusChange = true;
        newStatus = 'TRIP_COMPLETED';
        console.log('🎯 Trajet terminé');
      }
    }

    // Mettre à jour le statut si nécessaire
    if (shouldTriggerStatusChange && newStatus) {
      const updateStatusQuery = `
        UPDATE courses 
        SET statut = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `;

      await pool.query(updateStatusQuery, [newStatus, courseId]);
    }

    // Insérer la position dans l'historique de tracking
    const insertHistoryQuery = `
      INSERT INTO gps_tracking (course_id, chauffeur_id, latitude, longitude, accuracy, heading, speed, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
      RETURNING id, created_at
    `;

    const historyResult = await pool.query(insertHistoryQuery, [
      courseId,
      course.chauffeur_id,
      latitude,
      longitude,
      accuracy,
      heading,
      speed
    ]);

    // Nettoyer les anciennes positions (garder seulement les 100 dernières par course)
    const cleanupQuery = `
      DELETE FROM gps_tracking 
      WHERE course_id = $1 
      AND id NOT IN (
        SELECT id FROM gps_tracking 
        WHERE course_id = $1 
        ORDER BY created_at DESC 
        LIMIT 100
      )
    `;

    await pool.query(cleanupQuery, [courseId]);

    const response = {
      success: true,
      position: {
        ...newPosition,
        course_id: courseId
      },
      tracking: {
        distance_to_pickup: distanceToPickup,
        distance_to_destination: distanceToDestination,
        status_changed: shouldTriggerStatusChange,
        new_status: newStatus
      },
      history: {
        id: historyResult.rows[0].id,
        created_at: historyResult.rows[0].created_at
      },
      message: 'Position mise à jour avec succès'
    };

    console.log('✅ Position mise à jour:', response.position);
    console.log('🔚 === FIN MISE À JOUR POSITION ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 Erreur mise à jour position:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la mise à jour de la position'
    }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    console.log('📍 === RÉCUPÉRATION POSITION CHAUFFEUR ===');
    
    const { courseId } = params;

    if (!courseId) {
      return NextResponse.json({
        success: false,
        error: 'ID de course requis'
      }, { status: 400 });
    }

    // Récupérer la position actuelle du chauffeur
    const getCourseQuery = `
      SELECT 
        c.current_chauffeur_position,
        c.statut,
        c.depart_lat,
        c.depart_lng,
        c.arrivee_lat,
        c.arrivee_lng,
        c.updated_at
      FROM courses c
      WHERE c.id = $1
    `;

    const courseResult = await pool.query(getCourseQuery, [courseId]);
    
    if (courseResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Course non trouvée'
      }, { status: 404 });
    }

    const course = courseResult.rows[0];
    const currentPosition = course.current_chauffeur_position ? 
      JSON.parse(course.current_chauffeur_position) : null;

    // Calculer les distances
    let distanceToPickup = null;
    let distanceToDestination = null;

    if (currentPosition) {
      const pos: GPSPosition = currentPosition;

      if (course.depart_lat && course.depart_lng) {
        const pickupPosition: GPSPosition = {
          lat: parseFloat(course.depart_lat),
          lng: parseFloat(course.depart_lng),
          timestamp: new Date()
        };
        distanceToPickup = calculateDistance(pos, pickupPosition);
      }

      if (course.arrivee_lat && course.arrivee_lng) {
        const destinationPosition: GPSPosition = {
          lat: parseFloat(course.arrivee_lat),
          lng: parseFloat(course.arrivee_lng),
          timestamp: new Date()
        };
        distanceToDestination = calculateDistance(pos, destinationPosition);
      }
    }

    const response = {
      success: true,
      course_id: courseId,
      status: course.statut,
      current_position: currentPosition,
      last_updated: course.updated_at,
      distances: {
        to_pickup: distanceToPickup,
        to_destination: distanceToDestination
      }
    };

    console.log('✅ Position récupérée:', response.current_position);
    console.log('🔚 === FIN RÉCUPÉRATION POSITION ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 Erreur récupération position:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la récupération de la position'
    }, { status: 500 });
  }
}
