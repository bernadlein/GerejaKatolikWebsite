# Gereja Katolik Web

Fondasi website paroki dengan Nuxt 4, TypeScript, Tailwind CSS v4, dan deployment target Vercel.

## Local development

```bash
npm install
npm run dev
```

## Checks

```bash
npm run typecheck
npm test
npm run build
```

## Architecture

See `ARCHITECTURE.md`.

## Deployment

Push repository ke GitHub lalu import repository tersebut ke Vercel. Vercel akan mendeteksi Nuxt secara otomatis.

## Product roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for priorities and data requirements.

## Admin / Supabase CMS

Open `/admin`. For setup, database migrations, initial administrator and Vercel environment variables see [docs/CMS_SETUP.md](docs/CMS_SETUP.md). Without Supabase configuration, the admin opens a browser-local IndexedDB workspace with CRUD, media uploads and a private local preview. Public content remains unchanged. Configure Supabase for authenticated, shared publishing.
