export type NameType = "person" | "place" | "title";

export type TraditionId =
  | "ot"
  | "nt"
  | "torah"
  | "bom"
  | "dc"
  | "pogp"
  | "jst"
  | "dss";

export interface Tradition {
  id: TraditionId;
  label: string;
  sort_order: number;
  description?: string;
}

export interface NameForm {
  language: string;
  script?: string;
  form_text: string;
  transliteration?: string;
  strongs_id?: string;
  is_primary: boolean;
}

export interface ScriptureRef {
  id: string;
  tradition_id: TraditionId;
  book: string;
  chapter: number;
  verse_start: number;
  verse_end?: number;
  context_note?: string;
  external_url?: string;
  is_jst?: boolean;
}

export interface NameEntry {
  id: string;
  slug: string;
  primary_label: string;
  name_type: NameType;
  forms: NameForm[];
  aliases: string[];
  meaning: {
    summary_text: string;
    deep_dive_md?: string;
    source_attribution?: string;
  };
  scriptures: ScriptureRef[];
  tradition_ids: TraditionId[];
}

export interface NameFilters {
  tradition?: TraditionId;
  nameType?: NameType;
  query?: string;
}
