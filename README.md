# ShemIndex

Sacred names index: Hebrew and Greek forms, plain-language meanings, scholarly deep dives, and scripture references across the Old Testament, New Testament, Torah, Book of Mormon, Doctrine and Covenants, Pearl of Great Price, Joseph Smith Translation, and Dead Sea Scrolls.

## Stack

- **Next.js** (App Router) on **Vercel**
- **Tailwind CSS** — warm parchment desktop-first UI
- **Supabase** (optional) — Postgres when you want a live database
- **Local seed JSON** — works out of the box without Supabase

## Quick start

```bash
npm install
npm run seed        # regenerate data/seed/names.json from CSVs
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run seed` | Build seed JSON from `data/raw` CSVs |
| `npm run seed:supabase` | Push seed JSON to Supabase (requires env) |

## Data sources

- [BradyStephenson/bible-data](https://github.com/bradystephenson/bible-data)
- [Book of Mormon Onomasticon](https://onoma.lib.byu.edu/) (research reference)
- [DAHPN](https://www.dahpn.gwi.uni-muenchen.de/) (Dead Sea Scrolls / epigraphic)
- Curated LDS scripture tie-ins (original summaries)

Place CSV files in `data/raw/` then run `npm run seed`.

## Supabase setup

1. Create a Supabase project
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Copy `.env.example` to `.env.local` and fill in keys
4. Run `npm run seed:supabase`

## Deploy to Vercel

1. Push this repo to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set environment variables from `.env.example`
4. Deploy

The app reads from `data/seed/names.json` at build/runtime — no database required for the first deploy.

## Admin

Visit `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set. Edits save to `data/seed/names.json` in development; use Supabase for production persistence.

## License

Summaries are original. Attribute underlying datasets on the Sources page.
