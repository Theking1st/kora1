import { Pool } from 'pg';

// Connexion à PostgreSQL pour KoraGo - Version API
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:kora123@localhost:5432/kora_db',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Vérification de connexion
pool.on('connect', () => {
  console.log('✅ Connecté à PostgreSQL - API Routes');
});

pool.on('error', (err) => {
  console.error('❌ Erreur de connexion PostgreSQL:', err);
});

export default pool;
