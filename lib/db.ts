import { Pool } from 'pg';

// Lire les variables depuis env-config.txt
import fs from 'fs';
import path from 'path';

// Charger les variables depuis env-config.txt
const envConfigPath = path.join(process.cwd(), 'env-config.txt');
const envConfig = fs.readFileSync(envConfigPath, 'utf8');

// Parser les variables d'environnement
const envVars: { [key: string]: string } = {};
envConfig.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    const [, key, value] = match;
    envVars[key.trim()] = value.trim().replace(/^["']|["']$/g, '');
  }
});

// Connexion à PostgreSQL pour KoraGo
const pool = new Pool({
  connectionString: envVars.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Vérification de connexion
pool.on('connect', () => {
  console.log('✅ KoraGo connecté à PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Erreur PostgreSQL:', err);
});

export default pool;
