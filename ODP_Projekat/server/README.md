# Messenger Server (CommonJS, Windows-friendly)

## Setup
1) Napravi `.env` iz `.env.example` (ti ćeš svoje vrednosti kopirati).
2) Importuj `migrations.sql` u MySQL (`default_db`).
3) Pokreni:
```
npm install
npm run dev
```
- Dev koristi: **nodemon + ts-node** (stabilno na Windows).
- Build/start: `npm run build` pa `npm start`.

## Endpoints: /api/v1
- POST /auth/register { korisnickoIme, lozinka, uloga: "ADMIN"|"KORISNIK" }
- POST /auth/login { korisnickoIme, lozinka }
- GET /users/me  (Bearer)
- PUT /users/me  (Bearer)
- GET /users/contacts (Bearer)
- GET /conversations (Bearer)
- GET /conversations/:id/messages (Bearer)
- POST /messages { toUserId, content } (Bearer)
- POST /conversations/:id/read (Bearer)
