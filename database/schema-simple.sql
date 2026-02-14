-- Script SQL simplifié pour KoraGo - Client VTC Douala
-- Exécuter dans PostgreSQL

-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des utilisateurs (clients et chauffeurs)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    telephone VARCHAR(20) UNIQUE NOT NULL,
    nom VARCHAR(100),
    prenom VARCHAR(100),
    email VARCHAR(255) UNIQUE,
    photo_profil_url TEXT,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des chauffeurs
CREATE TABLE IF NOT EXISTS chauffeurs (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    note_moyenne DECIMAL(3,2) DEFAULT 0.0,
    nombre_courses INTEGER DEFAULT 0,
    position_lat DECIMAL(10,8),
    position_lng DECIMAL(11,8),
    disponible BOOLEAN DEFAULT TRUE,
    vehicule_plaque VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des courses
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id),
    chauffeur_id UUID REFERENCES chauffeurs(id),
    depart_lat DECIMAL(10,8) NOT NULL,
    depart_lng DECIMAL(11,8) NOT NULL,
    arrivee_lat DECIMAL(10,8) NOT NULL,
    arrivee_lng DECIMAL(11,8) NOT NULL,
    depart_adresse TEXT,
    arrivee_adresse TEXT,
    prix INTEGER NOT NULL,
    vehicule_type VARCHAR(50) NOT NULL,
    statut VARCHAR(50) DEFAULT 'en_attente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimisation
CREATE INDEX IF NOT EXISTS idx_users_telephone ON users(telephone);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_position ON chauffeurs(position_lat, position_lng);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_disponible ON chauffeurs(disponible);
CREATE INDEX IF NOT EXISTS idx_courses_client ON courses(client_id);
CREATE INDEX IF NOT EXISTS idx_courses_statut ON courses(statut);

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chauffeurs_updated_at BEFORE UPDATE ON chauffeurs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
