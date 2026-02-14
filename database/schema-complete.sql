-- Script SQL complet pour KoraGo - Client VTC Douala
-- Exécuter dans PostgreSQL

-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des utilisateurs (clients et chauffeurs)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role VARCHAR(20) NOT NULL CHECK (role IN ('client', 'chauffeur', 'admin')),
    telephone VARCHAR(20) UNIQUE NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    photo_profil_url TEXT,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des chauffeurs (extension de users)
CREATE TABLE IF NOT EXISTS chauffeurs (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    note_moyenne DECIMAL(3,2) DEFAULT 0.0,
    nombre_courses INTEGER DEFAULT 0,
    position_lat DECIMAL(10,8),
    position_lng DECIMAL(11,8),
    disponible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des véhicules
CREATE TABLE IF NOT EXISTS vehicules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chauffeur_id UUID REFERENCES chauffeurs(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('taxi', 'moto', 'covoiturage')),
    plaque VARCHAR(20) UNIQUE NOT NULL,
    modele VARCHAR(100) NOT NULL,
    couleur VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'en_attente' CHECK (status IN ('actif', 'en_attente', 'suspendu')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des documents
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('photo_profil', 'permis', 'cni', 'assurance', 'carte_grise')),
    file_url TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'en_attente' CHECK (status IN ('valide', 'en_attente', 'rejete')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des courses
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id),
    chauffeur_id UUID REFERENCES chauffeurs(id),
    vehicule_id UUID REFERENCES vehicules(id),
    depart_lat DECIMAL(10,8) NOT NULL,
    depart_lng DECIMAL(11,8) NOT NULL,
    arrivee_lat DECIMAL(10,8) NOT NULL,
    arrivee_lng DECIMAL(11,8) NOT NULL,
    depart_adresse TEXT,
    arrivee_adresse TEXT,
    prix INTEGER NOT NULL,
    vehicule_type VARCHAR(50) NOT NULL,
    statut VARCHAR(50) DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'en_cours', 'terminee', 'annulee')),
    covoiturage BOOLEAN DEFAULT FALSE,
    date_course TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des paiements (méthodes de paiement)
CREATE TABLE IF NOT EXISTS payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('card', 'mobile_money', 'cash')),
    name VARCHAR(100) NOT NULL,
    last4 VARCHAR(4),
    provider VARCHAR(20) CHECK (provider IN ('orange', 'mtn', 'moov')),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des avis
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chauffeur_id UUID REFERENCES chauffeurs(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    note INTEGER CHECK (note >= 1 AND note <= 5),
    commentaire TEXT,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des tickets de support
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id) ON DELETE CASCADE,
    sujet VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    statut VARCHAR(20) DEFAULT 'ouvert' CHECK (statut IN ('ouvert', 'en_cours', 'resolu')),
    reponse TEXT,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_resolution TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des notifications (pour mobile-first)
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('course', 'paiement', 'avis', 'support', 'promotion')),
    titre VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    lue BOOLEAN DEFAULT FALSE,
    date_envoi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index pour optimisation
CREATE INDEX IF NOT EXISTS idx_users_telephone ON users(telephone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_position ON chauffeurs(position_lat, position_lng);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_disponible ON chauffeurs(disponible);
CREATE INDEX IF NOT EXISTS idx_vehicules_chauffeur ON vehicules(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_vehicules_status ON vehicules(status);
CREATE INDEX IF NOT EXISTS idx_documents_user ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);
CREATE INDEX IF NOT EXISTS idx_courses_client ON courses(client_id);
CREATE INDEX IF NOT EXISTS idx_courses_chauffeur ON courses(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_courses_statut ON courses(statut);
CREATE INDEX IF NOT EXISTS idx_courses_date ON courses(date_course);
CREATE INDEX IF NOT EXISTS idx_payment_methods_user ON payment_methods(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_methods_default ON payment_methods(is_default);
CREATE INDEX IF NOT EXISTS idx_reviews_client ON reviews(client_id);
CREATE INDEX IF NOT EXISTS idx_reviews_chauffeur ON reviews(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_reviews_course ON reviews(course_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_client ON support_tickets(client_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_statut ON support_tickets(statut);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_lue ON notifications(lue);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_date ON notifications(date_envoi);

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

CREATE TRIGGER update_vehicules_updated_at BEFORE UPDATE ON vehicules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at BEFORE UPDATE ON payment_methods
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_tickets_updated_at BEFORE UPDATE ON support_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Données de démonstration (optionnel)
INSERT INTO users (id, role, telephone, nom, prenom, email, password_hash, verified) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'client', '+237699123456', 'Mbarga', 'Jean', 'jean.mbarga@example.com', '$2b$12$E5$sl85j3G5v3Z4v2Z4v2Z4', TRUE),
('550e8400-e29b-41d4-a716-446655440001', 'chauffeur', '+237697654321', 'Tchamba', 'Pierre', 'pierre.tchamba@example.com', '$2b$12$E5$sl85j3G5v3Z4v2Z4v2Z4', TRUE),
('550e8400-e29b-41d4-a716-446655440002', 'chauffeur', '+2376987654322', 'Etoa', 'Marie', 'marie.etoa@example.com', '$2b$12$E5$sl85j3G5v3Z4v2Z4v2Z4', TRUE);

INSERT INTO chauffeurs (id, note_moyenne, nombre_courses, position_lat, position_lng) VALUES
('550e8400-e29b-41d4-a716-446655440001', 4.8, 342, 4.0583, 9.7143),
('550e8400-e29b-41d4-a716-446655440002', 4.9, 567, 4.0483, 9.7043);

INSERT INTO vehicules (chauffeur_id, type, plaque, modele, couleur, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'taxi', 'CE 234 AB', 'Toyota Camry', 'Noir', 'actif'),
('550e8400-e29b-41d4-a716-446655440002', 'moto', 'CE 567 CD', 'Honda PCX', 'Rouge', 'actif');
