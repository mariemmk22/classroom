# Classroom — application fusionnée

Ce dépôt fusionne les deux backends (FastAPI) et les deux frontends (Next.js)
fournis en une seule application cohérente :

- **Design conservé** : celui de `src2` (shells Teacher/Student, palette
  bleu marine `#0F2E64` / ambre, composants UI `Badge`, `StatCard`,
  `EmptyState`, `Skeleton`, icônes SVG maison).
- **Fonctionnalités métier** (cours, modules, chapitres, leçons,
  inscriptions) : reprises du backend `app1` et de son frontend `src2`,
  inchangées.
- **Authentification MFA (TOTP) + espace Administrateur** : repris du
  backend `app__3_` et de son frontend `src__1_`, réintégrés dans
  l'architecture d'`app1` et redessinés avec les composants de `src2`.

## Structure

```
backend/    API FastAPI (SQLAlchemy, JWT, MFA, RBAC, upload de fichiers)
frontend/   Application Next.js 14 (App Router, Tailwind, axios)
```

## Démarrage rapide

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # à adapter (SECRET_KEY notamment)
uvicorn app.main:app --reload
```

Un compte administrateur est créé automatiquement au premier démarrage
(`DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` dans `.env`, par défaut
`admin@classroom.dev` / `Admin123!`).

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL doit pointer vers le backend
npm run dev
```

## Décisions d'architecture principales

1. **Rôles unifiés en anglais** (`student` / `teacher` / `admin`) : c'était
   déjà la convention d'`app1` et de `src2` (le design à conserver) ; les
   noms français (`etudiant`/`enseignant`) de l'autre paire ont été
   abandonnés pour éviter deux vocabulaires en parallèle.
2. **Statut de compte** : `is_active` (booléen, déjà présent dans `app1`)
   remplace l'énumération `Statut` (actif/suspendu) d'`app__3_` — un seul
   concept au lieu de deux.
3. **MFA** : flux en deux temps identique à `app__3_`
   (`/auth/login` → `temp_token` si MFA actif → `/auth/mfa/verify`),
   mais le token intermédiaire porte un type dédié (`pre_mfa`) vérifié
   par `decode_token`, pour qu'il ne puisse jamais servir de vrai
   access token même s'il fuite.
4. **Administration** : reconstruite comme une couche au-dessus du
   service utilisateurs existant (`user_service.py`), pas comme un module
   séparé avec son propre repository — un seul endroit gère les
   utilisateurs.
5. **Frontend** : un seul client HTTP (`lib/api-client.ts`, axios) et un
   seul système de stockage de tokens ; l'ancienne couche DI / repository
   pattern de `src__1_` n'a pas été reprise pour éviter deux façons de
   parler au backend.
6. **Garde de rôle** : `RequireRole` (client) complète le middleware Edge
   existant — celui-ci ne vérifiait que la présence d'une session, pas le
   rôle exact.
