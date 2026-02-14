-- Tables pour le suivi GPS et la gestion des statuts de course

-- Table pour le suivi GPS en temps réel
CREATE TABLE IF NOT EXISTS gps_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    chauffeur_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    accuracy DECIMAL(8, 2),
    heading DECIMAL(5, 2),
    speed DECIMAL(6, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_gps_tracking_course ON gps_tracking(course_id);
CREATE INDEX IF NOT EXISTS idx_gps_tracking_chauffeur ON gps_tracking(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_gps_tracking_created ON gps_tracking(created_at);

-- Table pour l'historique des mises à jour de course
CREATE TABLE IF NOT EXISTS course_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    chauffeur_position JSONB,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_course_updates_course ON course_updates(course_id);
CREATE INDEX IF NOT EXISTS idx_course_updates_status ON course_updates(status);
CREATE INDEX IF NOT EXISTS idx_course_updates_created ON course_updates(created_at);

-- Ajouter les colonnes manquantes à la table courses
ALTER TABLE courses 
ADD COLUMN IF NOT EXISTS current_chauffeur_position JSONB,
ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS en_route_pickup_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS arrived_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS trip_started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS trip_completed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS estimated_distance_to_pickup INTEGER, -- en mètres
ADD COLUMN IF NOT EXISTS estimated_time_to_pickup INTEGER, -- en secondes
ADD COLUMN IF NOT EXISTS estimated_trip_distance INTEGER, -- en mètres
ADD COLUMN IF NOT EXISTS estimated_trip_duration INTEGER, -- en secondes
ADD COLUMN IF NOT EXISTS actual_trip_distance INTEGER, -- en mètres
ADD COLUMN IF NOT EXISTS actual_trip_duration INTEGER, -- en secondes
ADD COLUMN IF NOT EXISTS final_price DECIMAL(10, 2),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- Mettre à jour les statuts existants pour correspondre aux nouveaux statuts
UPDATE courses 
SET statut = 'REQUESTED' 
WHERE statut = 'en_attente_acceptation';

UPDATE courses 
SET statut = 'ACCEPTED' 
WHERE statut = 'acceptee';

UPDATE courses 
SET statut = 'TRIP_STARTED' 
WHERE statut = 'en_cours';

UPDATE courses 
SET statut = 'TRIP_COMPLETED' 
WHERE statut = 'terminee';

UPDATE courses 
SET statut = 'CANCELLED' 
WHERE statut = 'annulee';

UPDATE courses 
SET statut = 'CANCELLED' 
WHERE statut = 'refusee';

-- Index pour optimiser les requêtes de tracking
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(statut);
CREATE INDEX IF NOT EXISTS idx_courses_chauffeur_status ON courses(chauffeur_id, statut);
CREATE INDEX IF NOT EXISTS idx_courses_client_status ON courses(client_id, statut);
CREATE INDEX IF NOT EXISTS idx_courses_updated ON courses(updated_at);

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_courses_updated_at ON courses;
CREATE TRIGGER update_courses_updated_at 
    BEFORE UPDATE ON courses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Afficher les statistiques après la création
SELECT 
    'gps_tracking' as table_name,
    COUNT(*) as row_count
FROM gps_tracking
UNION ALL
SELECT 
    'course_updates' as table_name,
    COUNT(*) as row_count
FROM course_updates
UNION ALL
SELECT 
    'courses' as table_name,
    COUNT(*) as row_count
FROM courses;

-- Afficher les courses par statut
SELECT 
    statut,
    COUNT(*) as count
FROM courses 
GROUP BY statut 
ORDER BY count DESC;
