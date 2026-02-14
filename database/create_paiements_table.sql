-- Table des paiements pour les chauffeurs
CREATE TABLE IF NOT EXISTS paiements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE NOT NULL,
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    montant INT NOT NULL,
    commission_kora INT DEFAULT 0, -- Commission prélevée par Kora
    montant_net INT NOT NULL, -- Montant reçu par le chauffeur
    statut TEXT CHECK (statut IN ('en_attente', 'effectue', 'echec')) DEFAULT 'en_attente',
    methode_paiement TEXT DEFAULT 'automatique',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    transaction_id TEXT
);

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_paiements_chauffeur ON paiements(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_paiements_course ON paiements(course_id);
CREATE INDEX IF NOT EXISTS idx_paiements_statut ON paiements(statut);
CREATE INDEX IF NOT EXISTS idx_paiements_created ON paiements(created_at DESC);
