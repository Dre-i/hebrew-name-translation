-- Traditions (scripture corpora)
CREATE TABLE IF NOT EXISTS traditions (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  parent_id TEXT REFERENCES traditions(id),
  description TEXT
);

CREATE TABLE IF NOT EXISTS name_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  primary_label TEXT NOT NULL,
  name_type TEXT NOT NULL CHECK (name_type IN ('person', 'place', 'title')),
  search_vector TSVECTOR,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS name_forms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_id UUID NOT NULL REFERENCES name_entries(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  script TEXT,
  form_text TEXT NOT NULL,
  transliteration TEXT,
  strongs_id TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS meanings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_id UUID NOT NULL UNIQUE REFERENCES name_entries(id) ON DELETE CASCADE,
  summary_text TEXT NOT NULL,
  deep_dive_md TEXT,
  source_attribution TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aliases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_id UUID NOT NULL REFERENCES name_entries(id) ON DELETE CASCADE,
  alias TEXT NOT NULL,
  UNIQUE(name_id, alias)
);

CREATE TABLE IF NOT EXISTS scripture_refs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tradition_id TEXT NOT NULL REFERENCES traditions(id),
  book TEXT NOT NULL,
  chapter INT NOT NULL,
  verse_start INT NOT NULL,
  verse_end INT,
  context_note TEXT,
  external_url TEXT,
  is_jst BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS name_scripture_links (
  name_id UUID NOT NULL REFERENCES name_entries(id) ON DELETE CASCADE,
  scripture_ref_id UUID NOT NULL REFERENCES scripture_refs(id) ON DELETE CASCADE,
  PRIMARY KEY (name_id, scripture_ref_id)
);

CREATE INDEX IF NOT EXISTS idx_name_entries_slug ON name_entries(slug);
CREATE INDEX IF NOT EXISTS idx_name_entries_type ON name_entries(name_type);
CREATE INDEX IF NOT EXISTS idx_name_entries_search ON name_entries USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_aliases_alias ON aliases(alias);
CREATE INDEX IF NOT EXISTS idx_scripture_refs_tradition ON scripture_refs(tradition_id);
CREATE INDEX IF NOT EXISTS idx_name_forms_name_id ON name_forms(name_id);

CREATE OR REPLACE FUNCTION update_name_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.primary_label, '') || ' ' ||
    coalesce((SELECT string_agg(a.alias, ' ') FROM aliases a WHERE a.name_id = NEW.id), '') || ' ' ||
    coalesce((SELECT string_agg(nf.form_text || ' ' || coalesce(nf.transliteration, ''), ' ') FROM name_forms nf WHERE nf.name_id = NEW.id), '')
  );
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS name_entries_search_update ON name_entries;
CREATE TRIGGER name_entries_search_update
  BEFORE INSERT OR UPDATE ON name_entries
  FOR EACH ROW EXECUTE FUNCTION update_name_search_vector();

ALTER TABLE name_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE name_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE meanings ENABLE ROW LEVEL SECURITY;
ALTER TABLE aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripture_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE name_scripture_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE traditions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read traditions" ON traditions FOR SELECT USING (true);
CREATE POLICY "Public read name_entries" ON name_entries FOR SELECT USING (true);
CREATE POLICY "Public read name_forms" ON name_forms FOR SELECT USING (true);
CREATE POLICY "Public read meanings" ON meanings FOR SELECT USING (true);
CREATE POLICY "Public read aliases" ON aliases FOR SELECT USING (true);
CREATE POLICY "Public read scripture_refs" ON scripture_refs FOR SELECT USING (true);
CREATE POLICY "Public read name_scripture_links" ON name_scripture_links FOR SELECT USING (true);

INSERT INTO traditions (id, label, sort_order, description) VALUES
  ('ot', 'Old Testament', 1, 'Tanakh / Old Testament names'),
  ('nt', 'New Testament', 2, 'New Testament names'),
  ('torah', 'Torah', 3, 'Genesis through Deuteronomy'),
  ('bom', 'Book of Mormon', 4, 'Book of Mormon names'),
  ('dc', 'Doctrine and Covenants', 5, 'D&C historical names'),
  ('pogp', 'Pearl of Great Price', 6, 'PoGP names'),
  ('jst', 'Joseph Smith Translation', 7, 'JST variant passages'),
  ('dss', 'Dead Sea Scrolls', 8, 'Epigraphic Hebrew names')
ON CONFLICT (id) DO NOTHING;
