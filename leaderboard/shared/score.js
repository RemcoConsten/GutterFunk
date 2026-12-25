// Ten-pin scoring, the bonus rules and the board keys. Pure functions. The page uses them directly,
// and tools/build-rules.js puts the same numbers into the Firestore rules, which are the real check.

export const MIN_MATCH_S = 60;         // the fastest real match, 12 strikes at 6 seconds or more per throw, takes over 70 seconds
export const MAX_MATCH_H = 3;          // a match ticket is worth nothing after this
export const TOP = 100;                // rows on a board. The rules refuse to give more
export const NAMES = 5;                // names per device, so that a phone can go round the table. Each name has its own row
export const rowId = (uid, slot) => slot ? `${uid}_${slot}` : uid;

const isPins = n => Number.isInteger(n) && n >= 0 && n <= 10;

// frames: ten lists of pins per ball, as the game keeps them. A strike in frames 1 to 9 is [10], not [10, 0].
export function validateFrames(frames) {
  const bad = why => ({ ok: false, why });
  if (!Array.isArray(frames) || frames.length !== 10) return bad('need ten frames');
  for (let f = 0; f < 10; f++) {
    const r = frames[f], n = `frame ${f + 1}: `;
    if (!Array.isArray(r) || r.length < 1 || r.length > 3) return bad(n + 'wrong number of balls');
    for (let i = 0; i < r.length; i++) if (!isPins(r[i])) return bad(n + 'not a pin count');
    const [a, b, c] = r;
    if (f < 9) {
      if (r.length !== (a === 10 ? 1 : 2)) return bad(n + 'wrong number of balls');
      if (a < 10 && a + b > 10) return bad(n + 'more than ten pins');
      continue;
    }
    if (r.length < 2) return bad(n + 'wrong number of balls');
    if (a < 10 && a + b > 10) return bad(n + 'more than ten pins');
    if (r.length !== (a === 10 || a + b === 10 ? 3 : 2)) return bad(n + 'wrong number of balls');   // strike or spare: one more
    if (a === 10 && b < 10 && b + c > 10) return bad(n + 'more than ten pins');
  }
  return { ok: true };
}

// Total of a finished game. Only for frames that passed validateFrames.
export function scoreFrames(frames) {
  const r = frames.flat();
  let sum = 0, i = 0;
  for (let f = 0; f < 9; f++) {
    const strike = r[i] === 10, spare = !strike && r[i] + r[i + 1] === 10;
    sum += r[i] + r[i + 1] + (strike || spare ? r[i + 2] : 0);
    i += strike ? 1 : 2;
  }
  return sum + frames[9].reduce((a, b) => a + b, 0);
}

// For the database: always 21 numbers, two per frame and three for the last one, 0 where no ball was thrown.
// With fixed places the rules can add up the score without a loop.
export const packRolls = frames => frames.flatMap((r, f) => [r[0], r[1] ?? 0, ...(f === 9 ? [r[2] ?? 0] : [])]);

// ---- bonus points. These must stay equal to PAYS and fairPlan() in the game.
const PAYS = { easy: 3, medium: 5, hard: 7, big: 8 }, COOL = 5;
const DEAL = ['big', 'medium', 'easy', 'hard', 'medium', 'hard'];
export const MAX_RIVAL = 9999;         // the game counts on after the eighth rival
export const validRival = r => Number.isInteger(r) && r >= 0 && r <= MAX_RIVAL;
export const eventCount = rival => Math.min(DEAL.length, 3 + Math.floor(rival / 2));

// Every bonus total a player can really end with: any set of beaten events, exactly one event is worth double, plus the cool one.
export function bonusTotals(rival) {
  const n = eventCount(rival), pays = DEAL.slice(0, n).map(t => PAYS[t]), out = new Set();
  for (let gold = 0; gold < n; gold++) for (let set = 0; set < 1 << n; set++) {
    let sum = 0;
    for (let i = 0; i < n; i++) if (set >> i & 1) sum += pays[i] * (i === gold ? 2 : 1);
    out.add(sum).add(sum + COOL);
  }
  return [...out].sort((a, b) => a - b);
}
export const maxBonus = rival => bonusTotals(rival).at(-1);
export const validBonus = (bonus, rival) => validRival(rival) && bonusTotals(rival).includes(bonus);

// ---- board keys, in UTC, because the rules only know UTC. Days and weeks are counted from 1970, weeks start on Monday.
// In the Netherlands a new day starts at 01:00 in winter and 02:00 in summer.
export const DAY = 864e5, WEEK = 7 * DAY, MONDAY = 3 * DAY;       // 1 January 1970 was a Thursday, three days after a Monday
export const dayNumber = ms => Math.floor(ms / DAY);
export const weekNumber = ms => Math.floor((ms + MONDAY) / WEEK);
export const boardIds = ms => ({ all: 'all', day: `day_${dayNumber(ms)}`, week: `week_${weekNumber(ms)}` });
