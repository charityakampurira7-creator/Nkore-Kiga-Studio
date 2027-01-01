import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { DICTIONARY_SEED } from '../data/dictionarySeed';
import { VOWEL_INVENTORY, CONSONANT_INVENTORY, SOUND_CHANGE_RULES } from '../data/phonologyData';
import { RIDDLES, SONGS, FOLKTALES } from '../data/culturalData';
import { NOUN_CLASSES, TENSE_MATRIX } from '../data/learningData';
import type {
  CorrectionItem,
  DictionaryEntry,
  TranslationHistoryItem,
} from '../types';

const IDB_NAME = 'nkore_kiga_sqlite_db';
const IDB_STORE = 'snapshots';
const SNAPSHOT_KEY = 'primary_v1';
const DICT_SEED_VERSION = 'kavunuuzi_full_v2';

let sqlPromise: Promise<SqlJsStatic> | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

export interface DbStats {
  dictionaryCount: number;
  customCount: number;
  phonemesCount: number;
  rulesCount: number;
  lessonsCount: number;
  culturalCount: number;
  correctionsPending: number;
  correctionsTotal: number;
  translationsCount: number;
  sizeBytes: number;
  engine: string;
}

export interface SqlQueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  elapsedMs: number;
  isWrite: boolean;
  error?: string;
}

function openSnapshotDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(IDB_STORE)) {
        idb.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
  });
}

async function readSnapshot(): Promise<Uint8Array | null> {
  try {
    const idb = await openSnapshotDb();
    return await new Promise<Uint8Array | null>((resolve) => {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(SNAPSHOT_KEY);
      req.onsuccess = () => {
        const res = req.result;
        if (res instanceof Uint8Array) {
          resolve(res);
        } else if (res instanceof ArrayBuffer) {
          resolve(new Uint8Array(res));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function persistSnapshot(db: Database): Promise<void> {
  try {
    const bytes = db.export();
    const idb = await openSnapshotDb();
    await new Promise<void>((resolve, reject) => {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(bytes, SNAPSHOT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Snapshot save failed'));
    });
  } catch {
    // Non-fatal in private browsing or restricted storage environments
  }
}

async function getSqlStatic(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }
  return sqlPromise;
}

function createSchema(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS dictionary (
      id TEXT PRIMARY KEY,
      headword TEXT NOT NULL,
      pos TEXT NOT NULL,
      english TEXT NOT NULL,
      plural TEXT,
      noun_class TEXT,
      dialect TEXT NOT NULL DEFAULT 'both',
      category TEXT NOT NULL,
      example_rk TEXT,
      example_en TEXT,
      source TEXT NOT NULL,
      ipa TEXT,
      verified INTEGER NOT NULL DEFAULT 1,
      is_custom INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_dictionary_headword ON dictionary(headword);
    CREATE INDEX IF NOT EXISTS idx_dictionary_category ON dictionary(category);

    CREATE TABLE IF NOT EXISTS phonemes (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      grapheme TEXT NOT NULL,
      ipa TEXT NOT NULL,
      description TEXT NOT NULL,
      dialect_note TEXT
    );

    CREATE TABLE IF NOT EXISTS pronunciation_rules (
      id TEXT PRIMARY KEY,
      pattern TEXT NOT NULL,
      result TEXT NOT NULL,
      explanation TEXT NOT NULL,
      examples_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      section TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cultural_items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      title_rk TEXT NOT NULL,
      title_en TEXT NOT NULL,
      body_rk TEXT NOT NULL,
      body_en TEXT NOT NULL,
      performer TEXT,
      meta TEXT
    );

    CREATE TABLE IF NOT EXISTS recordings (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      target_text TEXT,
      category TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      duration_sec REAL NOT NULL,
      size_bytes INTEGER NOT NULL,
      transcript TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS corrections (
      id TEXT PRIMARY KEY,
      entry_headword TEXT NOT NULL,
      field TEXT NOT NULL,
      original_value TEXT NOT NULL,
      suggested_value TEXT NOT NULL,
      note TEXT NOT NULL,
      dialect TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS translations_history (
      id TEXT PRIMARY KEY,
      direction TEXT NOT NULL,
      source_text TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function upsertSeedDictionary(db: Database): void {
  const dictStmt = db.prepare(`
    INSERT OR REPLACE INTO dictionary
      (id, headword, pos, english, plural, noun_class, dialect, category, example_rk, example_en, source, ipa, verified, is_custom)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const entry of DICTIONARY_SEED) {
    dictStmt.run([
      String(entry.id),
      entry.headword,
      entry.pos,
      entry.english,
      entry.plural ?? null,
      entry.nounClass ?? null,
      entry.dialect,
      entry.category,
      entry.exampleRk ?? null,
      entry.exampleEn ?? null,
      entry.source,
      entry.ipa ?? null,
      entry.verified ? 1 : 0,
      entry.isCustom ? 1 : 0,
    ]);
  }
  dictStmt.free();
  db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('dict_seed_version', ?)", [DICT_SEED_VERSION]);
}

function seedDictionaryOnly(db: Database): void {
  db.run('BEGIN TRANSACTION');
  try {
    upsertSeedDictionary(db);
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

function seedDatabase(db: Database): void {
  db.run('BEGIN TRANSACTION');
  try {
    upsertSeedDictionary(db);

    const phStmt = db.prepare(`
      INSERT OR REPLACE INTO phonemes (id, kind, grapheme, ipa, description, dialect_note)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    VOWEL_INVENTORY.forEach((v, idx) => {
      phStmt.run([
        `v-${idx}-${v.grapheme}`,
        `vowel-${v.type}`,
        v.grapheme,
        v.ipa,
        v.englishGuide,
        v.dialectNote ?? null,
      ]);
    });
    CONSONANT_INVENTORY.forEach((c, idx) => {
      phStmt.run([
        `c-${idx}-${c.grapheme}`,
        'consonant',
        c.grapheme,
        c.ipa,
        `${c.description} — ${c.rule}`,
        c.dialectNote ?? null,
      ]);
    });
    phStmt.free();

    const ruleStmt = db.prepare(`
      INSERT OR REPLACE INTO pronunciation_rules (id, pattern, result, explanation, examples_json)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const rule of SOUND_CHANGE_RULES) {
      ruleStmt.run([
        rule.id,
        rule.pattern,
        rule.result,
        rule.explanation,
        JSON.stringify(rule.examples),
      ]);
    }
    ruleStmt.free();

    const lessonStmt = db.prepare(`
      INSERT OR REPLACE INTO lessons (id, section, title, summary, payload_json)
      VALUES (?, ?, ?, ?, ?)
    `);
    NOUN_CLASSES.forEach((nc, idx) => {
      lessonStmt.run([
        `nc-${idx}`,
        'noun-class',
        nc.name ?? `Class ${idx + 1}`,
        nc.meaning ?? '',
        JSON.stringify(nc),
      ]);
    });
    TENSE_MATRIX.forEach((t, idx) => {
      lessonStmt.run([
        `tense-${idx}`,
        'verb-tense',
        t.name ?? `Tense ${idx + 1}`,
        t.formula ?? '',
        JSON.stringify(t),
      ]);
    });
    lessonStmt.free();

    const cultStmt = db.prepare(`
      INSERT OR REPLACE INTO cultural_items (id, kind, title_rk, title_en, body_rk, body_en, performer, meta)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of RIDDLES) {
      cultStmt.run([r.id, 'riddle', r.promptRk, r.promptEn, r.answerRk, r.answerEn, r.performer, r.source]);
    }
    for (const s of SONGS) {
      cultStmt.run([s.id, 'song', s.titleRk, s.titleEn, s.lyricsRk.join('\n'), s.lyricsEn.join('\n'), s.performer, s.theme]);
    }
    for (const f of FOLKTALES) {
      cultStmt.run([f.id, 'folktale', f.titleRk, f.titleEn, f.excerptRk.join('\n'), f.storyEn.join('\n'), f.performer, f.moral]);
    }
    cultStmt.free();

    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

export async function initSqliteDb(): Promise<Database> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const SQL = await getSqlStatic();
      const existing = await readSnapshot();
      let db: Database;
      if (existing && existing.byteLength > 0) {
        try {
          db = new SQL.Database(existing);
          createSchema(db);
          const countRes = db.exec('SELECT COUNT(*) FROM dictionary');
          const count = Number(countRes[0]?.values[0]?.[0] ?? 0);
          if (count === 0) {
            seedDatabase(db);
            await persistSnapshot(db);
          } else {
            const verRes = db.exec("SELECT value FROM settings WHERE key = 'dict_seed_version'");
            const version = String(verRes[0]?.values[0]?.[0] ?? '');
            if (version !== DICT_SEED_VERSION) {
              seedDictionaryOnly(db);
              await persistSnapshot(db);
            }
          }
        } catch {
          db = new SQL.Database();
          createSchema(db);
          seedDatabase(db);
          await persistSnapshot(db);
        }
      } else {
        db = new SQL.Database();
        createSchema(db);
        seedDatabase(db);
        await persistSnapshot(db);
      }
      dbInstance = db;
      return db;
    })();
  }
  return initPromise;
}

function rowToEntry(row: (string | number | Uint8Array | null)[]): DictionaryEntry {
  return {
    id: String(row[0] ?? ''),
    headword: String(row[1] ?? ''),
    pos: String(row[2] ?? 'n.'),
    english: String(row[3] ?? ''),
    plural: row[4] ? String(row[4]) : undefined,
    nounClass: row[5] ? String(row[5]) : undefined,
    dialect: (String(row[6] ?? 'both') as DictionaryEntry['dialect']),
    category: String(row[7] ?? 'General'),
    exampleRk: row[8] ? String(row[8]) : undefined,
    exampleEn: row[9] ? String(row[9]) : undefined,
    source: String(row[10] ?? 'Local SQLite'),
    ipa: row[11] ? String(row[11]) : undefined,
    verified: Number(row[12] ?? 0) === 1,
    isCustom: Number(row[13] ?? 0) === 1,
  };
}

export async function listDictionaryEntries(): Promise<DictionaryEntry[]> {
  const db = await initSqliteDb();
  const res = db.exec(`
    SELECT id, headword, pos, english, plural, noun_class, dialect, category, example_rk, example_en, source, ipa, verified, is_custom
    FROM dictionary
    ORDER BY LOWER(headword) ASC
  `);
  if (!res.length) return [];
  return res[0].values.map(rowToEntry);
}

export async function upsertDictionaryEntry(entry: DictionaryEntry): Promise<void> {
  const db = await initSqliteDb();
  db.run(
    `INSERT OR REPLACE INTO dictionary
      (id, headword, pos, english, plural, noun_class, dialect, category, example_rk, example_en, source, ipa, verified, is_custom)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(entry.id),
      entry.headword.trim(),
      entry.pos.trim(),
      entry.english.trim(),
      entry.plural?.trim() || null,
      entry.nounClass?.trim() || null,
      entry.dialect,
      entry.category.trim() || 'General',
      entry.exampleRk?.trim() || null,
      entry.exampleEn?.trim() || null,
      entry.source.trim() || 'Native Speaker Entry',
      entry.ipa?.trim() || null,
      entry.verified ? 1 : 0,
      entry.isCustom ? 1 : 0,
    ]
  );
  await persistSnapshot(db);
}

export async function deleteDictionaryEntry(id: string | number): Promise<void> {
  const db = await initSqliteDb();
  db.run('DELETE FROM dictionary WHERE id = ?', [String(id)]);
  await persistSnapshot(db);
}

export async function listCorrections(): Promise<CorrectionItem[]> {
  const db = await initSqliteDb();
  const res = db.exec(`
    SELECT id, entry_headword, field, original_value, suggested_value, note, dialect, status, created_at
    FROM corrections
    ORDER BY created_at DESC
  `);
  if (!res.length) return [];
  return res[0].values.map((r) => ({
    id: String(r[0]),
    entryHeadword: String(r[1]),
    field: String(r[2]),
    originalValue: String(r[3]),
    suggestedValue: String(r[4]),
    note: String(r[5]),
    dialect: String(r[6]) as CorrectionItem['dialect'],
    status: String(r[7]) as CorrectionItem['status'],
    createdAt: new Date(Number(r[8])).toISOString(),
  }));
}

export async function addCorrection(item: Omit<CorrectionItem, 'id' | 'status' | 'createdAt'>): Promise<CorrectionItem> {
  const db = await initSqliteDb();
  const now = Date.now();
  const full: CorrectionItem = {
    ...item,
    id: `corr-${now}-${Math.random().toString(36).slice(2, 6)}`,
    status: 'pending',
    createdAt: new Date(now).toISOString(),
  };
  db.run(
    `INSERT INTO corrections (id, entry_headword, field, original_value, suggested_value, note, dialect, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      full.id,
      full.entryHeadword,
      full.field,
      full.originalValue,
      full.suggestedValue,
      full.note,
      full.dialect,
      full.status,
      now,
    ]
  );
  await persistSnapshot(db);
  return full;
}

const FIELD_COLUMN_MAP: Record<string, string> = {
  headword: 'headword',
  english: 'english',
  plural: 'plural',
  nounClass: 'noun_class',
  exampleRk: 'example_rk',
  exampleEn: 'example_en',
  ipa: 'ipa',
  pos: 'pos',
};

export async function updateCorrectionStatus(
  id: string,
  status: CorrectionItem['status'],
  apply = false
): Promise<void> {
  const db = await initSqliteDb();
  if (apply && status === 'applied') {
    const res = db.exec(
      'SELECT entry_headword, field, suggested_value FROM corrections WHERE id = ?',
      [id]
    );
    const row = res[0]?.values[0];
    if (row) {
      const headword = String(row[0]);
      const field = String(row[1]);
      const suggested = String(row[2]);
      const col = FIELD_COLUMN_MAP[field];
      if (col) {
        db.run(`UPDATE dictionary SET ${col} = ?, verified = 1 WHERE LOWER(headword) = LOWER(?)`, [
          suggested,
          headword,
        ]);
      }
    }
  }
  db.run('UPDATE corrections SET status = ? WHERE id = ?', [status, id]);
  await persistSnapshot(db);
}

export async function listTranslationHistory(): Promise<TranslationHistoryItem[]> {
  const db = await initSqliteDb();
  const res = db.exec(`
    SELECT id, direction, source_text, translated_text, created_at
    FROM translations_history
    ORDER BY created_at DESC
    LIMIT 60
  `);
  if (!res.length) return [];
  return res[0].values.map((r) => ({
    id: String(r[0]),
    direction: String(r[1]) as TranslationHistoryItem['direction'],
    sourceText: String(r[2]),
    translatedText: String(r[3]),
    createdAt: new Date(Number(r[4])).toISOString(),
  }));
}

export async function addTranslationHistory(
  item: Omit<TranslationHistoryItem, 'id' | 'createdAt'>
): Promise<void> {
  const db = await initSqliteDb();
  db.run(
    `INSERT INTO translations_history (id, direction, source_text, translated_text, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [
      `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      item.direction,
      item.sourceText,
      item.translatedText,
      Date.now(),
    ]
  );
  await persistSnapshot(db);
}

export async function clearTranslationHistory(): Promise<void> {
  const db = await initSqliteDb();
  db.run('DELETE FROM translations_history');
  await persistSnapshot(db);
}

export async function runSqlQuery(sql: string): Promise<SqlQueryResult> {
  const db = await initSqliteDb();
  const trimmed = sql.trim();
  if (!trimmed) {
    return { columns: [], rows: [], rowCount: 0, elapsedMs: 0, isWrite: false };
  }
  const t0 = performance.now();
  const isWrite = /^(INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|REPLACE|VACUUM|PRAGMA)/i.test(trimmed);
  try {
    const results = db.exec(trimmed);
    const elapsedMs = Math.max(0.1, Number((performance.now() - t0).toFixed(2)));
    if (isWrite) {
      await persistSnapshot(db);
    }
    if (!results.length) {
      return {
        columns: ['status'],
        rows: [[isWrite ? 'Statement executed and saved to IndexedDB.' : '0 rows returned.']],
        rowCount: 0,
        elapsedMs,
        isWrite,
      };
    }
    const first = results[0];
    const rows = first.values.map((r) =>
      r.map((cell) => {
        if (cell === null || cell === undefined) return null;
        if (cell instanceof Uint8Array) return `<BLOB ${cell.byteLength}B>`;
        return cell;
      })
    );
    return {
      columns: first.columns,
      rows,
      rowCount: rows.length,
      elapsedMs,
      isWrite,
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      elapsedMs: Number((performance.now() - t0).toFixed(2)),
      isWrite,
      error: err instanceof Error ? err.message : 'SQL execution failed',
    };
  }
}

export async function getDbStats(): Promise<DbStats> {
  const db = await initSqliteDb();
  const scalar = (q: string): number => Number(db.exec(q)[0]?.values[0]?.[0] ?? 0);
  const bytes = db.export();
  return {
    dictionaryCount: scalar('SELECT COUNT(*) FROM dictionary'),
    customCount: scalar('SELECT COUNT(*) FROM dictionary WHERE is_custom = 1'),
    phonemesCount: scalar('SELECT COUNT(*) FROM phonemes'),
    rulesCount: scalar('SELECT COUNT(*) FROM pronunciation_rules'),
    lessonsCount: scalar('SELECT COUNT(*) FROM lessons'),
    culturalCount: scalar('SELECT COUNT(*) FROM cultural_items'),
    correctionsPending: scalar("SELECT COUNT(*) FROM corrections WHERE status = 'pending'"),
    correctionsTotal: scalar('SELECT COUNT(*) FROM corrections'),
    translationsCount: scalar('SELECT COUNT(*) FROM translations_history'),
    sizeBytes: bytes.byteLength,
    engine: 'sql.js WASM (SQLite 3)',
  };
}

export async function exportSqliteBytes(): Promise<Uint8Array> {
  const db = await initSqliteDb();
  return db.export();
}

export async function exportDictionaryJson(): Promise<string> {
  const entries = await listDictionaryEntries();
  return JSON.stringify(entries, null, 2);
}

function csvEscape(val: string | undefined): string {
  const s = val ?? '';
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function exportDictionaryCsv(): Promise<string> {
  const entries = await listDictionaryEntries();
  const header = 'id,headword,pos,english,plural,nounClass,dialect,category,exampleRk,exampleEn,source,ipa,verified,isCustom';
  const lines = entries.map((e) =>
    [
      csvEscape(String(e.id)),
      csvEscape(e.headword),
      csvEscape(e.pos),
      csvEscape(e.english),
      csvEscape(e.plural),
      csvEscape(e.nounClass),
      csvEscape(e.dialect),
      csvEscape(e.category),
      csvEscape(e.exampleRk),
      csvEscape(e.exampleEn),
      csvEscape(e.source),
      csvEscape(e.ipa),
      e.verified ? '1' : '0',
      e.isCustom ? '1' : '0',
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export async function importSqliteBytes(bytes: Uint8Array): Promise<void> {
  const SQL = await getSqlStatic();
  const candidate = new SQL.Database(bytes);
  // Validate expected table exists
  candidate.exec('SELECT COUNT(*) FROM dictionary');
  createSchema(candidate);
  if (dbInstance) {
    dbInstance.close();
  }
  dbInstance = candidate;
  await persistSnapshot(candidate);
}

export async function importDictionaryJson(jsonText: string): Promise<number> {
  const parsed = JSON.parse(jsonText) as Partial<DictionaryEntry>[];
  if (!Array.isArray(parsed)) {
    throw new Error('JSON file must contain an array of dictionary entries.');
  }
  const db = await initSqliteDb();
  let imported = 0;
  db.run('BEGIN TRANSACTION');
  try {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO dictionary
        (id, headword, pos, english, plural, noun_class, dialect, category, example_rk, example_en, source, ipa, verified, is_custom)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of parsed) {
      if (!item.headword || !item.english) continue;
      stmt.run([
        item.id ? String(item.id) : `imp-${Date.now()}-${imported}`,
        String(item.headword).trim(),
        String(item.pos || 'n.'),
        String(item.english).trim(),
        item.plural ? String(item.plural) : null,
        item.nounClass ? String(item.nounClass) : null,
        item.dialect === 'runyankore' || item.dialect === 'rukiga' ? item.dialect : 'both',
        String(item.category || 'Imported'),
        item.exampleRk ? String(item.exampleRk) : null,
        item.exampleEn ? String(item.exampleEn) : null,
        String(item.source || 'JSON Import'),
        item.ipa ? String(item.ipa) : null,
        item.verified ? 1 : 0,
        1,
      ]);
      imported++;
    }
    stmt.free();
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
  await persistSnapshot(db);
  return imported;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

export async function importDictionaryCsv(csvText: string): Promise<number> {
  const lines = csvText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) throw new Error('CSV must include a header row and at least one entry.');
  const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
  const idx = (name: string) => headers.indexOf(name.toLowerCase());
  const hwIdx = idx('headword');
  const enIdx = idx('english');
  if (hwIdx === -1 || enIdx === -1) {
    throw new Error('CSV header must contain "headword" and "english" columns.');
  }
  const db = await initSqliteDb();
  let imported = 0;
  db.run('BEGIN TRANSACTION');
  try {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO dictionary
        (id, headword, pos, english, plural, noun_class, dialect, category, example_rk, example_en, source, ipa, verified, is_custom)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const headword = cols[hwIdx]?.trim();
      const english = cols[enIdx]?.trim();
      if (!headword || !english) continue;
      const col = (name: string) => {
        const k = idx(name);
        return k >= 0 ? cols[k]?.trim() || null : null;
      };
      const dialectRaw = col('dialect');
      const dialect = dialectRaw === 'runyankore' || dialectRaw === 'rukiga' ? dialectRaw : 'both';
      stmt.run([
        col('id') || `csv-${Date.now()}-${i}`,
        headword,
        col('pos') || 'n.',
        english,
        col('plural'),
        col('nounClass'),
        dialect,
        col('category') || 'Imported',
        col('exampleRk'),
        col('exampleEn'),
        col('source') || 'CSV Import',
        col('ipa'),
        col('verified') === '1' ? 1 : 0,
        1,
      ]);
      imported++;
    }
    stmt.free();
    db.run('COMMIT');
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
  await persistSnapshot(db);
  return imported;
}

export async function resetSqliteDb(): Promise<void> {
  const SQL = await getSqlStatic();
  if (dbInstance) {
    dbInstance.close();
  }
  const fresh = new SQL.Database();
  createSchema(fresh);
  seedDatabase(fresh);
  dbInstance = fresh;
  await persistSnapshot(fresh);
}
