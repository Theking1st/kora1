-- Créer la table des chauffeurs
CREATE TABLE IF NOT EXISTS chauffeurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permis_conduite VARCHAR(50),
    vehicule_id UUID REFERENCES vehicules(id) ON DELETE CASCADE,
    statut VARCHAR(20) CHECK (statut IN ('en_attente', 'approuve', 'suspendu', 'active')) DEFAULT 'en_attente',
    note_admin TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_chauffeurs_user_id ON chauffeurs(user_id);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_vehicule_id ON chauffeurs(vehicule_id);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_statut ON chauffeurs(statut);

-- Créer la table des clients
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    telephone VARCHAR(20) UNIQUE NOT NULL,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_telephone ON clients(telephone);

-- Message de confirmation
SELECT 'Tables chauffeurs et clients créées avec succès !' AS message;
