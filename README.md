# Zombie Infection Site

Sito per partita stile "ce l'hai" in modalita infezione. Deploy consigliato: **Vercel** (API serverless) + **Supabase** (database).

## Funzioni

- Area giocatore: registrazione nome, pulsante `Sono infetto` irreversibile.
- Area staff: password, lista giocatori, reset stato fine partita.

## Supabase (una tantum)

1. Crea un progetto su [Supabase](https://supabase.com).
2. SQL Editor: incolla ed esegui il contenuto di `supabase/migrations/001_players.sql` (tabella `players`).
3. In **Project Settings -> API** copia:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (solo backend, non esporre al client).

## Vercel

1. Pusha questo repo su GitHub (root del repo = questa cartella `zombie-infection-site`).
2. Vercel → **Add New Project** → importa il repo.
3. **Environment Variables** (Production + Preview se vuoi):

   | Nome | Valore |
   |------|--------|
   | `SUPABASE_URL` | URL progetto |
   | `SUPABASE_SERVICE_ROLE_KEY` | chiave service role |
   | `STAFF_PASSWORD` | password staff |
   | `SESSION_SECRET` | stringa lunga casuale (firma cookie staff) |

4. Deploy. URL tipo `https://tuo-progetto.vercel.app`

- Giocatori: `/`
- Staff: `/staff.html`

## Sviluppo locale

```bash
npm install
npx vercel login
npx vercel link
npx vercel env pull .env.local
npm run dev
```

Oppure crea `.env.local` con le stesse variabili del pannello Vercel, poi `npm run dev`.

## Note

- I dati vivono in Supabase: niente perdita dati al riavvio come sul file JSON locale.
- Sessione staff = cookie firmato con `SESSION_SECRET` (non usa piu express-session).
