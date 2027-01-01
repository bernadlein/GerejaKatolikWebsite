# Architecture

## Principles

1. UI components never decide business rules.
2. Domain code is framework-agnostic and lives in `shared/domain`.
3. Application use-cases orchestrate domain operations.
4. Infrastructure implements repository contracts and can be replaced without changing UI.
5. Nuxt composables adapt application use-cases to Vue reactivity.
6. Server routes stay thin and delegate to application/domain services when backend features are added.

## Dependency direction

`components/pages -> composables -> application -> domain <- infrastructure`

The domain layer must not import Vue, Nuxt, Tailwind, database clients, or HTTP clients.

## Planned modules

- Mass schedules
- Parish announcements
- Parish bulletin / Warta
- Sacraments
- Events and registrations
- Communities / ministries
- Gallery
- Contact and office hours
- Admin/CMS

Each module should repeat the same separation: domain contract, use-case, infrastructure adapter, composable/server adapter, UI.

## Liturgy module
- `shared/domain/liturgy`: civil date, Gregorian computus, seasons, principal celebrations, typed repository contract.
- `app/infrastructure/liturgy`: static adapter with verified reading references and links; replace with authorized local Ordo data adapter.
- `app/application/liturgy`: day/month use cases and month navigation.
- `app/presenters/liturgy`: Indonesian date labels, colors and display models.
- `app/composables/useLiturgicalCalendar.ts`: SSR-safe date state, parish timezone, reactive selection.
- `app/components/liturgy`: reusable presentation components, no calendar calculation.
- `app/pages/liturgi.vue`: composition, SEO, date input.

The computed calendar is a seasonal/principal-feast overview, not a full authoritative Ordo. Preserve the distinction between season color and verified celebration color. Missing references must link to the source and not be fabricated. See `docs/ROADMAP.md` and `npm test`.

## CMS & Supabase
The admin module extends the repository boundary rather than putting database calls in Vue components. Shared domain schemas validate payloads; a server application use case derives immutable keys and orchestrates mutations. Admin APIs authenticate each request with Supabase Auth, check staff role, and use the user's JWT (no service-role credentials). Postgres RLS remains the authoritative access boundary. Optimistic version checks avoid overwriting concurrent edits. Public adapters read published records only; static data is used exclusively in intentionally unconfigured mode, except computed seasonal liturgy. The reusable form renderer uses module metadata; adding a module requires schema, migration, metadata, and a public adapter. See `docs/CMS_SETUP.md`.
