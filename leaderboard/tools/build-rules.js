// Puts the word patterns and the numbers from shared/ into firestore.rules.template, and writes firestore.rules (not in git).
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as S from '../shared/score.js';
import * as N from '../shared/names.js';

const text = s => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const list = r => `[${S.bonusTotals(r).join(', ')}]`;
const FILL = {
  BONUS: `rival < 2 ? ${list(0)}\n        : rival < 4 ? ${list(2)}\n        : rival < 6 ? ${list(4)}\n        : ${list(6)}`,
  FOLD: N.FOLD.map(([re, to]) => `.replace(${text(re)}, '${to}')`).join(''),
  PART: text(N.PART), WHOLE: N.WHOLE.map(w => `s.matches(${text(w)})`).join('\n        || '), SHAPE: text(N.SHAPE), ALLOWED: text(N.ALLOWED), NAME_MIN: N.NAME_MIN, NAME_MAX: N.NAME_MAX,
  MAX_RIVAL: S.MAX_RIVAL, TOP: S.TOP, NAMES: S.NAMES,
  ROWS: `[${[...Array(S.NAMES)].map((_, i) => i ? `request.auth.uid + '_${i}'` : 'request.auth.uid').join(', ')}]`, MIN_MS: S.MIN_MATCH_S * 1e3, MAX_MS: S.MAX_MATCH_H * 36e5, DAY: S.DAY, WEEK: S.WEEK, MONDAY: S.MONDAY
};
export const buildRules = () => readFileSync(new URL('../firestore.rules.template', import.meta.url), 'utf8')
  .replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in FILL)) throw Error('unknown ' + k); return FILL[k]; });

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const out = new URL('../firestore.rules', import.meta.url), rules = buildRules();
  writeFileSync(out, rules);
  console.log(`firestore.rules written, ${Math.ceil(rules.length / 1024)} KB (limit 256)`);
}
