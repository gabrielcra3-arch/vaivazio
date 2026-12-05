# Project memory

## Product intent & audience

- **VaiVazio**: bus transit app built with Next.js + Supabase (PostgreSQL).
- Features: bus lines (linhas) with occupancy (lotação), zones, and routes; stops (paradas); upcoming arrivals (chegadas); habitual routes (rotas habituais); favorites; alerts; user preferences (profile screen).
- Audience: transit riders; UI text is in Brazilian Portuguese.

## Brand personality & voice

- (Inferred) Everyday commuter utility; Portuguese-language UI naming suggests a local, friendly brand.

## Visual design & UX direction

- Screens: Home, Lines (list), Map (live map with fetched lines), Stop detail, Line detail, Favorites, Profile, Nearby stop.
- Interactive state (favorites, alerts, preferences) is expected to persist, not reset on reload.

## Decisions, constraints & rationale

- Supabase as database; 7 tables: `linhas`, `paradas`, `chegadas`, rotas habituais, favoritos, alertas, preferências.
- Seed data migrated from previously hardcoded constants (5 lines, 3 stops, 9 arrivals).
- RLS enabled on all tables; permissions scoped to app read/write needs.
- Data fetching is async end-to-end; pages must `await` fetchers; guards added for undefined values during load (e.g., `selected` line while loading).
- Production build prerenders all pages (~16) from the live database — used as a connection verification step.
- No auth: favorites/preferences are shared across all users (accepted limitation for now).

## Open questions & assumptions

- Should favorites and preferences be per-user? Next step would be adding login/registration.
- Whether alerts need push/realtime delivery (currently persisted records only).