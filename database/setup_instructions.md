# 🗄️ Configuration Base de Données PostgreSQL pour KoraGo

## 📋 Prérequis

1. **PostgreSQL** installé sur votre machine
2. **Base de données** créée pour KoraGo
3. **Node.js** et environnement de développement

## 🔧 Étapes de Configuration

### 1. Créer la Base de Données

```bash
# Se connecter à PostgreSQL
psql -U postgres

# Créer la base de données KoraGo
CREATE DATABASE korago;
CREATE USER korago_user WITH PASSWORD 'korago_password';
GRANT ALL PRIVILEGES ON DATABASE korago TO korago_user;
\q
```

### 2. Configurer le Fichier d'Environnement

Ouvrez le fichier `env-config.txt` à la racine du projet :

```env
# Configuration PostgreSQL
DATABASE_URL=postgresql://korago_user:korago_password@localhost:5432/korago

# Configuration Next.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre_secret_key_ici
```

### 3. Exécuter le Script SQL

```bash
# Exécuter le script de création
psql -U korago_user -d korago -f database/create_admin.sql

# Ou copier-coller le contenu dans psql
psql -U korago_user -d korago
```

### 4. Vérifier la Connexion

```bash
# Démarrer le serveur de développement
npm run dev

# Vérifier les logs pour la connexion PostgreSQL
# Vous devriez voir : "✅ KoraGo connecté à PostgreSQL"
```

## 🗂️ Structure des Tables

### 📋 Tables Principales

1. **users** - Utilisateurs du système
   - id (UUID)
   - nom, prenom, telephone, email
   - password, role, verified
   - created_at, updated_at

2. **chauffeurs** - Informations spécifiques chauffeurs
   - id (UUID, référence users)
   - statut (PENDING/APPROVED/REJECTED)
   - raison_refus, date_validation
   - note_moyenne, nombre_courses

3. **vehicules** - Informations véhicules
   - id (UUID)
   - chauffeur_id (référence users)
   - marque, modele, annee, couleur, plaque, type

4. **documents_chauffeur** - Documents des chauffeurs
   - id (UUID)
   - chauffeur_id (référence users)
   - type_document, nom_fichier, contenu (base64)
   - statut (PENDING/VERIFIED/REJECTED)

5. **notifications_chauffeur** - Notifications système
   - id (UUID)
   - chauffeur_id (référence users)
   - type, message, date_creation, lue

6. **admin_actions** - Actions des administrateurs
   - id (UUID)
   - admin_id, chauffeur_id (références users)
   - action (APPROVE/REJECT), raison, date_action

## 🔐 Compte Administrateur

### 📱 Identifiants par Défaut

```
📞 Téléphone : +237612345678
🔑 Mot de passe : KoraAdmin2024!
👤 Rôle : admin
📧 Email : admin@korago.com
```

### ✅ Statut du Compte

- **verified** : true
- **statut chauffeur** : APPROVED
- **permissions** : Accès complet KoraControl

## 🚀 Test de Connexion

### 1. Via l'Interface Web

1. Allez sur : `http://localhost:3000/auth/login`
2. Sélectionnez **"Admin"**
3. Entrez : `+237612345678`
4. Entrez : `KoraAdmin2024!`
5. Cliquez sur **"Se connecter"**

### 2. Vérification Directe

```sql
-- Vérifier que l'admin existe
SELECT id, nom, prenom, telephone, email, role, verified 
FROM users 
WHERE role = 'admin' AND telephone = '+237612345678';
```

## 🛠️ Dépannage

### ❌ Erreurs Courantes

#### 1. "Erreur serveur lors de la connexion"

**Solution :**
```bash
# Vérifier que PostgreSQL tourne
pg_ctl status

# Vérifier la connexion
psql -U korago_user -d korago -c "SELECT 1;"
```

#### 2. "Fichier lib/db non trouvé"

**Solution :**
- Vérifiez que le fichier `lib/db.ts` existe
- Vérifiez que `env-config.txt` contient `DATABASE_URL`

#### 3. "Connection refused"

**Solution :**
```bash
# Vérifier que PostgreSQL écoute sur le bon port
netstat -an | grep 5432

# Modifier le port si nécessaire dans DATABASE_URL
```

### 🔍 Logs Utiles

```bash
# Logs PostgreSQL
tail -f /var/log/postgresql/postgresql-*.log

# Logs Next.js
npm run dev 2>&1 | grep -i postgres
```

## 📊 Requêtes SQL Utiles

### 👥 Vérifier les Utilisateurs

```sql
-- Tous les utilisateurs
SELECT role, COUNT(*) as nombre 
FROM users 
GROUP BY role;

-- Admins
SELECT * FROM users WHERE role = 'admin';

-- Chauffeurs en attente
SELECT u.*, c.statut 
FROM users u 
JOIN chauffeurs c ON c.id = u.id 
WHERE u.role = 'chauffeur' AND c.statut = 'PENDING';
```

### 📈 Statistiques

```sql
-- Statistiques globales
SELECT 
  (SELECT COUNT(*) FROM users WHERE role = 'client') as clients,
  (SELECT COUNT(*) FROM users WHERE role = 'chauffeur') as chauffeurs,
  (SELECT COUNT(*) FROM users WHERE role = 'admin') as admins,
  (SELECT COUNT(*) FROM chauffeurs WHERE statut = 'PENDING') as chauffeurs_en_attente;
```

## 🔄 Maintenance

### 🗑️ Nettoyage (Développement)

```sql
-- Supprimer toutes les données (développement uniquement)
TRUNCATE TABLE admin_actions CASCADE;
TRUNCATE TABLE notifications_chauffeur CASCADE;
TRUNCATE TABLE documents_chauffeur CASCADE;
TRUNCATE TABLE vehicules CASCADE;
TRUNCATE TABLE chauffeurs CASCADE;
TRUNCATE TABLE users CASCADE;

-- Recréer l'admin
INSERT INTO users (nom, prenom, telephone, email, password, role, verified)
VALUES ('Administrateur', 'KoraGo', '+237612345678', 'admin@korago.com', 'KoraAdmin2024!', 'admin', true);
```

### 📈 Sauvegarde

```bash
# Sauvegarde complète
pg_dump -U korago_user korago > korago_backup.sql

# Restauration
psql -U korago_user korago < korago_backup.sql
```

---

## ✅ Checklist de Configuration

- [ ] PostgreSQL installé et démarré
- [ ] Base de données `korago` créée
- [ ] Utilisateur `korago_user` créé avec droits
- [ ] Fichier `env-config.txt` configuré
- [ ] Script `create_admin.sql` exécuté
- [ ] Connexion testée avec succès
- [ ] Admin peut se connecter à KoraControl

**Une fois ces étapes terminées, votre système KoraGo sera fully fonctionnel avec base de données !** 🎯✨
