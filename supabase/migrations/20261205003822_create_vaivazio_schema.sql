/*
# VaiVazio schema: bus network catalog + user state

1. Short description
- Creates the tables the VaiVazio bus-tracking app needs: a catalog of bus lines,
  stops and real-time arrivals (previously hardcoded in the app), plus tables that
  persist the user's favorites, arrival alerts and travel preferences (previously
  kept only in memory and lost on every reload).

2. New Tables
- `lines`: one row per bus line (code, name, direction, ETA, occupancy %, vehicle
  details, per-zone occupancy `zones`, route sequence `route`, optional map
  position `map`, confidence %).
- `stops`: one row per bus stop (number, name, direction, address, walking
  distance, number of lines served, and a `tip` with the calmest upcoming bus).
- `arrivals`: upcoming bus arrivals per stop; each row belongs to a stop
  (`stop_id`), carries the line (`line_id`), destination, ETA, occupancy
  (nullable when unknown), passenger counts, a human note, the data source and
  whether it is the calmest option (`calmest`).
- `habitual_routes`: the user's saved daily routes shown on the home screen.
- `favorites`: saved favorites as (kind, ref_id) pairs, kind is 'line' or 'stop'.
- `alerts`: active arrival-alert keys.
- `preferences`: travel preference toggles (pref_id + enabled).

3. Security
- This app has no sign-in: it is single-tenant and the data is intentionally
  shared between all visitors of this device/app.
- Row Level Security is ENABLED on every table.
- Policies allow `anon` and `authenticated` to read the catalog
  (lines, stops, arrivals, habitual_routes) and to read/write their own app
  state (favorites, alerts, preferences). USING (true) is safe here because the
  data is intentionally public/shared and there is no multi-user isolation.
- Grants: SELECT only on catalog tables; SELECT/INSERT/DELETE on favorites,
  alerts and preferences (alerts/preferences updates happen via
  insert-or-delete, so no UPDATE grant is needed); favorites toggles use
  upsert-like delete+insert so no UPDATE grant there either.

4. Notes
- Primary keys for catalog rows are stable text ids ('010', 'masp-trianon', ...)
  that match the URLs the app already uses, so seeding is idempotent.
- Nested structures (zones, route, sectors, map, tip) are stored as JSONB and
  keep the exact shape the frontend already consumes.
*/

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS lines (
  id text PRIMARY KEY,
  code text NOT NULL,
  name text NOT NULL,
  short_destination text NOT NULL DEFAULT '',
  direction text NOT NULL DEFAULT '',
  next_stop text NOT NULL DEFAULT '',
  eta integer NOT NULL DEFAULT 0,
  distance text NOT NULL DEFAULT '',
  occupancy integer NOT NULL DEFAULT 0,
  crowd_hint text NOT NULL DEFAULT '',
  vehicle text NOT NULL DEFAULT '',
  features text NOT NULL DEFAULT '',
  free_seats text NOT NULL DEFAULT '',
  sectors jsonb NOT NULL DEFAULT '[]'::jsonb,
  zones jsonb NOT NULL DEFAULT '[]'::jsonb,
  zone_tip text NOT NULL DEFAULT '',
  route jsonb NOT NULL DEFAULT '[]'::jsonb,
  map jsonb,
  confidence integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stops (
  id text PRIMARY KEY,
  number text NOT NULL,
  name text NOT NULL,
  direction text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  walk text NOT NULL DEFAULT '',
  walk_meters integer NOT NULL DEFAULT 0,
  lines_served integer NOT NULL DEFAULT 0,
  tip jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS arrivals (
  id text PRIMARY KEY,
  stop_id text NOT NULL REFERENCES stops(id) ON DELETE CASCADE,
  line_id text NOT NULL,
  destination text NOT NULL,
  sub text NOT NULL DEFAULT '',
  eta integer NOT NULL DEFAULT 0,
  time text NOT NULL DEFAULT '',
  occupancy integer,
  passengers integer,
  capacity integer,
  note text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT '',
  source_icon text NOT NULL DEFAULT '',
  updated text NOT NULL DEFAULT '',
  calmest boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS arrivals_stop_id_idx ON arrivals (stop_id);

CREATE TABLE IF NOT EXISTS habitual_routes (
  id text PRIMARY KEY,
  label text NOT NULL,
  icon text NOT NULL DEFAULT 'star',
  line_id text,
  path text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT '',
  tier text NOT NULL DEFAULT 'unknown',
  href text NOT NULL DEFAULT '#',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS favorites (
  kind text NOT NULL CHECK (kind IN ('line', 'stop')),
  ref_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, ref_id)
);

CREATE TABLE IF NOT EXISTS alerts (
  key text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS preferences (
  pref_id text PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT false
);

-- ---------------------------------------------------------------------------
-- 2. Row Level Security
-- ---------------------------------------------------------------------------

ALTER TABLE lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE arrivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE habitual_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE preferences ENABLE ROW LEVEL SECURITY;

-- Catalog data is intentionally public (single-tenant app, no sign-in).
DROP POLICY IF EXISTS "catalog_read_lines" ON lines;
CREATE POLICY "catalog_read_lines" ON lines FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "catalog_read_stops" ON stops;
CREATE POLICY "catalog_read_stops" ON stops FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "catalog_read_arrivals" ON arrivals;
CREATE POLICY "catalog_read_arrivals" ON arrivals FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "catalog_read_habitual_routes" ON habitual_routes;
CREATE POLICY "catalog_read_habitual_routes" ON habitual_routes FOR SELECT
TO anon, authenticated USING (true);

-- App state is writable by the app's single shared audience (no auth).
DROP POLICY IF EXISTS "favorites_select" ON favorites;
CREATE POLICY "favorites_select" ON favorites FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "favorites_insert" ON favorites;
CREATE POLICY "favorites_insert" ON favorites FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "favorites_delete" ON favorites;
CREATE POLICY "favorites_delete" ON favorites FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "alerts_select" ON alerts;
CREATE POLICY "alerts_select" ON alerts FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "alerts_insert" ON alerts;
CREATE POLICY "alerts_insert" ON alerts FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "alerts_delete" ON alerts;
CREATE POLICY "alerts_delete" ON alerts FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "preferences_select" ON preferences;
CREATE POLICY "preferences_select" ON preferences FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "preferences_insert" ON preferences;
CREATE POLICY "preferences_insert" ON preferences FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "preferences_update" ON preferences;
CREATE POLICY "preferences_update" ON preferences FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

-- ---------------------------------------------------------------------------
-- 3. Grants (Data API access)
-- ---------------------------------------------------------------------------

GRANT SELECT ON lines, stops, arrivals, habitual_routes TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON favorites, alerts TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON preferences TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Seed data (stable ids; safe to re-run)
-- ---------------------------------------------------------------------------

INSERT INTO lines (id, code, name, short_destination, direction, next_stop, eta, distance, occupancy, crowd_hint, vehicle, features, free_seats, sectors, zones, zone_tip, route, map, confidence) VALUES
('010', '010', 'Centro / Terminal', 'Terminal', 'Sentido Terminal Sul', 'Al. Santos', 3, '380m', 28,
 'Muitos assentos livres', '4082', 'Ar-condicionado • Piso baixo', '24 assentos livres',
 '["low","low","mid","empty"]',
 '[{"name":"Dianteira","occupancy":40,"seats":[true,true,false,false]},{"name":"Meio","occupancy":30,"seats":[true,false,false,false]},{"name":"Traseira","occupancy":15,"seats":[false,false,true,false]}]',
 'Área dianteira um pouco mais cheia • Área traseira com mais assentos vagos. Prefira aguardar na parte de trás da parada.',
 '[{"name":"Av. Brigadeiro Luís Antônio, 2300","status":"passed","detail":"Passou às 14:26","tag":"Concluído"},{"name":"Masp / Trianon","status":"target","detail":"Em 3 min • ~4 pessoas descem","tag":"+2 embarques","tagTier":"low"},{"name":"Al. Santos","status":"next","detail":"Em 7 min (1,4 km)","tag":"+8 embarques","tagTier":"mid"},{"name":"Terminal Bandeira","status":"final","detail":"Em 18 min (5,1 km)","tag":"Ponto final","tagTier":"high"}]',
 '{"x":26,"y":62}', 96),
('175P', '175P', 'Metrô Santana / Ana Rosa', 'Santana', 'Sentido Santana', 'Av. Brigadeiro', 7, '1,1 km', 58,
 'Lugares sentados limitados', '3190', 'Via Av. 23 de Maio • Acessível', '8 assentos livres',
 '["mid","mid","high","low"]',
 '[{"name":"Dianteira","occupancy":65,"seats":[true,true,true,false]},{"name":"Meio","occupancy":55,"seats":[true,false,true,true]},{"name":"Traseira","occupancy":35,"seats":[false,false,true,false]}]',
 'Área dianteira: Moderada • Área traseira: Baixa (mais assentos vagos). Prefira aguardar na parte de trás da parada.',
 '[{"name":"Av. Central, 420","status":"passed","detail":"Passou às 14:22","tag":"Concluído"},{"name":"Masp / Trianon","status":"target","detail":"Em 7 min • ~6 pessoas descem","tag":"+5 embarques","tagTier":"mid"},{"name":"Praça Santos Dumont","status":"next","detail":"Em 14 min (3,2 km)","tag":"+8 embarques","tagTier":"mid"},{"name":"Metrô Santana","status":"final","detail":"Em 31 min (9,8 km)","tag":"Ponto final","tagTier":"high"}]',
 '{"x":56,"y":46}', 92),
('856R', '856R', 'Lapa / Socorro', 'Lapa', 'Sentido Lapa', 'Rua da Consolação', 12, '2,3 km', 84,
 'Viagem apenas em pé no momento', '5521', 'Via Rebouças / Pinheiros', 'Sem assentos disponíveis',
 '["high","crowded","high","high"]',
 '[{"name":"Dianteira","occupancy":92,"seats":[true,true,true,true]},{"name":"Meio","occupancy":85,"seats":[true,true,true,false]},{"name":"Traseira","occupancy":72,"seats":[true,true,false,true]}]',
 'Ônibus cheio em todos os setores. A traseira tem um pouco mais de espaço em pé.',
 '[{"name":"Av. Paulista, 900","status":"passed","detail":"Passou às 14:20","tag":"Concluído"},{"name":"Masp / Trianon","status":"target","detail":"Em 12 min • ~3 pessoas descem","tag":"+11 embarques","tagTier":"high"},{"name":"Rua da Consolação","status":"next","detail":"Em 16 min (1,9 km)","tag":"+9 embarques","tagTier":"high"},{"name":"Terminal Lapa","status":"final","detail":"Em 38 min (11,2 km)","tag":"Ponto final","tagTier":"high"}]',
 '{"x":79,"y":34}', 88),
('875M', '875M', 'Perdizes / Masp', 'Perdizes', 'Sentido Masp', 'Av. Sumaré', 9, '2,8 km', 46,
 'Alguns assentos livres', '2217', 'Ar-condicionado • Wi-Fi livre', '12 assentos livres',
 '["mid","low","low","mid"]',
 '[{"name":"Dianteira","occupancy":55,"seats":[true,true,false,false]},{"name":"Meio","occupancy":40,"seats":[true,false,false,true]},{"name":"Traseira","occupancy":38,"seats":[false,true,false,false]}]',
 'Ocupação bem distribuída. O meio do ônibus tem mais espaço livre.',
 '[{"name":"Av. Sumaré, 1200","status":"passed","detail":"Passou às 14:24","tag":"Concluído"},{"name":"Masp / Trianon","status":"target","detail":"Em 9 min • ~5 pessoas descem","tag":"+4 embarques","tagTier":"low"},{"name":"Rua Augusta, 1200","status":"next","detail":"Em 13 min (1,2 km)","tag":"+6 embarques","tagTier":"mid"},{"name":"Terminal Princesa Isabel","status":"final","detail":"Em 27 min (6,4 km)","tag":"Ponto final","tagTier":"high"}]',
 null, 94),
('702U', '702U', 'Butantã / USP', 'USP', 'Sentido Cidade Universitária', 'Av. Rebouças', 5, '900m', 94,
 'Lotado, aguarde o próximo', '6610', 'Articulado • Acessível', 'Sem espaço confortável',
 '["crowded","crowded","high","crowded"]',
 '[{"name":"Dianteira","occupancy":97,"seats":[true,true,true,true]},{"name":"Meio","occupancy":95,"seats":[true,true,true,true]},{"name":"Traseira","occupancy":88,"seats":[true,true,true,false]}]',
 'Veículo lotado. O próximo da linha passa em 11 min com ocupação moderada.',
 '[{"name":"Metrô Consolação","status":"passed","detail":"Passou às 14:27","tag":"Concluído"},{"name":"Masp / Trianon","status":"target","detail":"Em 5 min • ~2 pessoas descem","tag":"+14 embarques","tagTier":"crowded"},{"name":"Av. Rebouças, 3000","status":"next","detail":"Em 11 min (2,6 km)","tag":"+10 embarques","tagTier":"high"},{"name":"Cidade Universitária","status":"final","detail":"Em 34 min (10,3 km)","tag":"Ponto final","tagTier":"high"}]',
 '{"x":14,"y":30}', 90)
ON CONFLICT (id) DO NOTHING;

INSERT INTO stops (id, number, name, direction, address, walk, walk_meters, lines_served, tip) VALUES
('masp-trianon', '429', 'Masp / Trianon', 'Sentido Centro', 'Av. Paulista, 1578', 'A 85m (1 min a pé)', 85, 8,
 '{"line":"010","eta":3,"occupancy":55,"nextEta":9,"nextOccupancy":18}'),
('al-santos', '4110', 'Parada Al. Santos', 'Sentido Paraíso', 'Al. Santos, 2100', 'A 120m (2 min a pé)', 120, 4,
 '{"line":"875M","eta":4,"occupancy":62,"nextEta":10,"nextOccupancy":24}'),
('augusta', '3307', 'Parada Augusta', 'Sentido Jardins', 'Rua Augusta, 1200', 'A 450m (6 min a pé)', 450, 5,
 '{"line":"010","eta":5,"occupancy":38,"nextEta":12,"nextOccupancy":15}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO arrivals (id, stop_id, line_id, destination, sub, eta, time, occupancy, passengers, capacity, note, source, source_icon, updated, calmest, sort_order) VALUES
('masp-trianon-1', 'masp-trianon', '010', 'Terminal Bandeira', 'Veículo convencional • Acessível', 3, '14:32', 55, 32, 60,
 'Assentos limitados, circulação livre no corredor.', 'Sensores APC integrados', 'sensors', 'Há 45s', false, 1),
('masp-trianon-2', 'masp-trianon', '010', 'Terminal Bandeira', 'Ar condicionado • Wi-Fi livre', 9, '14:38', 18, 11, 60,
 'Muitos assentos disponíveis. Excelente para trabalhar, ler ou descansar.', 'Telemetria direta da frota', 'speed', 'Há 30s', true, 2),
('masp-trianon-3', 'masp-trianon', '175P', 'Metrô Santana', 'Via Av. 23 de Maio', 6, '14:35', 78, 47, 60,
 'Ônibus cheio, poucos lugares em pé. Embarque pela porta traseira mais lento.', 'SPTrans Olho Vivo', 'satellite_alt', 'Há 1 min', false, 3),
('masp-trianon-4', 'masp-trianon', '856R', 'Socorro', 'Via Rebouças / Pinheiros', 14, '14:43', null, null, null,
 'Veículo sem telemetria em tempo real no momento.', 'Horário programado', 'schedule', '', false, 4),
('al-santos-1', 'al-santos', '875M', 'Perdizes', 'Ar-condicionado • Wi-Fi livre', 4, '14:33', 62, 37, 60,
 'Alguns lugares sentados no fundo do veículo.', 'Sensores APC integrados', 'sensors', 'Há 20s', false, 1),
('al-santos-2', 'al-santos', '875M', 'Perdizes', 'Veículo convencional', 10, '14:39', 24, 14, 60,
 'Viagem tranquila com muitos assentos vagos.', 'Telemetria direta da frota', 'speed', 'Há 40s', true, 2),
('al-santos-3', 'al-santos', '702U', 'Cidade Universitária', 'Articulado • Acessível', 7, '14:36', 94, 112, 120,
 'Lotado. Considere aguardar o próximo veículo.', 'SPTrans Olho Vivo', 'satellite_alt', 'Há 1 min', false, 3),
('augusta-1', 'augusta', '010', 'Terminal Bandeira', 'Veículo convencional • Acessível', 5, '14:34', 38, 23, 60,
 'Assentos disponíveis em todo o veículo.', 'Sensores APC integrados', 'sensors', 'Há 15s', true, 1),
('augusta-2', 'augusta', '875M', 'Perdizes', 'Ar-condicionado', 8, '14:37', 33, 20, 60,
 'Viagem tranquila, assentos livres no meio.', 'Telemetria direta da frota', 'speed', 'Há 50s', false, 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO habitual_routes (id, label, icon, line_id, path, status, tier, href, sort_order) VALUES
('trabalho', 'Trabalho', 'work', '010', 'Av. Paulista → Sé', 'Fluxo tranquilo agora', 'low', '/linhas/010', 1),
('faculdade', 'Faculdade', 'school', '875M', 'Perdizes → Masp', 'Passa a cada 9 min', 'mid', '/linhas/875M', 2),
('augusta', 'Parada Augusta', 'pin_drop', null, 'Rua Augusta, 1200', '3 linhas vazias', 'low', '/paradas/augusta', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO favorites (kind, ref_id) VALUES
('line', '010'), ('line', '875M'), ('stop', 'masp-trianon'), ('stop', 'augusta')
ON CONFLICT (kind, ref_id) DO NOTHING;

INSERT INTO preferences (pref_id, enabled) VALUES
('calm', true), ('access', false), ('push', true)
ON CONFLICT (pref_id) DO NOTHING;
