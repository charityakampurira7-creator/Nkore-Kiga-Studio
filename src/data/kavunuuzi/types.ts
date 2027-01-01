/**
 * Compact representation of a Kavunuuzi (UNESCO/Makerere 2009) Runyankore-Rukiga
 * dictionary entry.
 *
 * Tuple layout: [headword, pos, english, plural?, dialect?, ref?]
 * - headword: Runyankore-Rukiga headword (subscript digits stripped or kept clean)
 * - pos:      part of speech ('n.', 'v.', 'adj.', 'adv.', 'conj.', 'prep.', 'pron.', 'int.', 'phr.', 'suf.', 'pfx.')
 * - english:  concise, accurate English translation derived from the dictionary gloss/definition
 * - plural:   plural form when documented
 * - dialect:  'b' = both (default), 'r' = runyankore, 'k' = rukiga
 * - ref:      optional cross-reference headword target (for See: / Ref: resolution)
 */
export type KavRow = readonly [
  rk: string,
  pos: string,
  en: string,
  plural?: string,
  dialect?: 'b' | 'r' | 'k',
  ref?: string,
];
