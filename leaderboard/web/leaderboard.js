// Online leaderboard for Turf War. Knows nothing about the page or the 3D game: the game calls these functions and shows the answers.
//
// Nothing in here can break the game. No function throws, every wait ends within 8 seconds, and every answer is
// { ok: true, ... } or { ok: false, reason, detail? }. Reasons:
//   off       no config, the leaderboard does not exist     offline   no connection, or something blocks it
//   slow      no answer in time                             closed    the free quota of today is used up
//   rate      too many new players at the moment            name      detail: short, long, chars, bad, full or server
//   rejected  the rules said no. detail: frames, bonus, expired, no-match or server
//   none      there is nothing to retry, or no best score yet          error     something else, detail has the code
import { config as defaults } from './leaderboard.config.js';
import { HOUSE, RIVALS } from './house.js';
import * as S from '../shared/score.js';
import { checkName as check, plain, NAME_MAX } from '../shared/names.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';   // the official Firebase files, only loaded when needed
const WAIT = 8000, GIVE_UP = 20000, FRESH = 60000, VALID = S.MAX_MATCH_H * 36e5;
const LATER = new Set(['offline', 'slow', 'closed', 'error']);       // worth another try
const no = (reason, detail) => ({ ok: false, reason, ...(detail && { detail }) });

export function createLeaderboard({ config = defaults, load = file => import(SDK + file + '.js'), storage = null, now = Date.now, wait = WAIT, giveUp = GIVE_UP } = {}) {
  // ---- memory: localStorage when it works, else only for this visit
  const memory = {};
  const store = () => { try { return storage || globalThis.localStorage; } catch { return null; } };
  const read = k => { try { const t = store()?.getItem('gf-lb-' + k); if (t) return JSON.parse(t); } catch { /* blocked or damaged */ } return memory[k] ?? null; };
  const write = (k, v) => { if (v === null) delete memory[k]; else memory[k] = v; try { if (v === null) store()?.removeItem('gf-lb-' + k); else store()?.setItem('gf-lb-' + k, JSON.stringify(v)); } catch { /* blocked or full */ } };

  // ---- time limits and errors
  const within = (p, ms) => { let t; return Promise.race([p, new Promise((_, bad) => { t = setTimeout(() => bad({ code: 'deadline-exceeded' }), ms); })]).finally(() => clearTimeout(t)); };
  function why(e) {
    const code = String(e?.code || '').replace(/^firestore\//, '');
    if (code === 'permission-denied' || code === 'unauthenticated') return no('rejected', 'server');
    if (code === 'resource-exhausted') return no('closed');
    if (code === 'deadline-exceeded') return no('slow');
    if (code === 'auth/too-many-requests' || code === 'auth/quota-exceeded') return no('rate');
    if (code === 'unavailable' || code === 'auth/network-request-failed' || e instanceof TypeError) return no('offline');
    return no('error', code || String(e?.message || e).slice(0, 80));
  }
  const safe = async (f, ms = wait) => { try { return await within(f(), ms); } catch (e) { return why(e); } };
  // writes go one after the other, so that a slow start of a match can never overtake the next one
  let queue = Promise.resolve();
  const inLine = f => { const p = queue.then(() => within(f(), giveUp)); queue = p.catch(() => {}); return p; };

  // ---- Firebase, on first use
  const enabled = () => !!(config?.firebase?.apiKey && config.firebase.projectId && globalThis.location?.protocol !== 'file:');
  const once = f => { let p; return () => p ??= f().catch(e => { p = null; throw e; }); };   // a failed load may be tried again
  const getDb = once(async () => {
    const [app, fs] = await Promise.all([load('app'), load('firestore-lite')]), A = app.initializeApp(config.firebase, 'leaderboard');
    if (config.appCheckSiteKey) { const c = await load('app-check'); c.initializeAppCheck(A, { provider: new c.ReCaptchaEnterpriseProvider(config.appCheckSiteKey), isTokenAutoRefreshEnabled: true }); }
    return { A, fs, db: fs.getFirestore(A) };
  });
  const getAuth = once(async () => {
    const [{ A }, a] = await Promise.all([getDb(), load('auth')]);
    const auth = a.initializeAuth(A, { persistence: [a.indexedDBLocalPersistence, a.browserLocalPersistence, a.inMemoryPersistence] });
    await auth.authStateReady(); return { a, auth };
  });
  const signIn = async () => { const { a, auth } = await getAuth(), u = auth.currentUser || (await a.signInAnonymously(auth)).user; if (read('me') !== u.uid) write('me', u.uid); return u.uid; };

  // ---- names: every name on this device has its own place, 0 to 4, and with that its own row. { k: as typed, n: as on the board }
  const places = () => { const l = read('names'); return Array.isArray(l) ? l.filter(p => p && typeof p.k === 'string' && typeof p.n === 'string').slice(0, S.NAMES) : []; };
  const names = () => places().map(p => p.n);
  const own = id => { const me = read('me'); return !!me && (id === me || String(id).startsWith(me + '_')); };
  const known = () => ['all', 'week', 'day'].flatMap(w => { const id = S.boardIds(now())[w], b = cache.get(id) || read('board-' + id); return Array.isArray(b?.list) ? b.list : []; });
  // which name and which place. A name that somebody else has gets a number: two people can both be called Jan
  function place(input) {
    const c = check(input); if (!c.ok) return no('name', c.detail);
    const key = plain(c.name), list = places(); let slot = list.findIndex(p => plain(p.n) === key);
    if (slot >= 0) return { ok: true, name: c.name, key: list[slot].k, slot, taken: false };
    slot = list.findIndex(p => p.k === key); if (slot >= 0) return { ok: true, name: list[slot].n, key, slot, taken: true };
    if (list.length >= S.NAMES) return no('name', 'full');
    const used = new Set([...known().filter(p => !own(p.id)).map(p => plain(String(p.name))), ...HOUSE.map(h => plain(h.name)), ...list.map(p => plain(p.n))]); let name = c.name;
    for (let i = 2; used.has(plain(name)) && i < 1000; i++) name = [...c.name].slice(0, NAME_MAX - 1 - String(i).length).join('').trim() + ' ' + i;
    return { ok: true, name, key, slot: list.length, taken: name !== c.name };
  }
  // before the question for a name: who is on the board, and the name that this device used before it could have more than one
  async function prepare() { if (!enabled()) return no('off'); const [r] = await Promise.all([first(), board('all'), board('week')]); return r; }
  let asked = null;
  async function first() {
    const me = read('me'); if (places().length || !me || asked === me) return { ok: true };
    return safe(async () => {
      const uid = await signIn(), { fs, db } = await getDb(), d = (await fs.getDoc(fs.doc(db, 'boards', 'all', 's', uid))).data();
      if (typeof d?.name === 'string' && !places().length) write('names', [{ k: plain(d.name), n: d.name }]);
      asked = uid; return { ok: true };
    });
  }

  // ---- a match
  let match = null;
  function start(m) {
    m.reason = null;
    return m.starting = inLine(async () => {
      if (read('pending')) { const r = await send(read('pending')); if (LATER.has(r.reason)) return r; }     // a new ticket would wipe the waiting score
      if (m !== match) return no('rejected', 'no-match');
      const uid = await signIn(), { fs, db } = await getDb(), ref = fs.doc(db, 'tickets', uid);
      await fs.setDoc(ref, { t: fs.serverTimestamp(), r: m.rival });
      const t = (await fs.getDoc(ref)).data().t.toMillis();
      m.ticket = { uid, t, skew: t - now() };                         // the server clock counts, not the one of the player
      return { ok: true };
    }).catch(why).then(r => { m.starting = null; if (!r.ok) m.reason = r; return r; });
  }
  function begin(rival) {
    match = { rival: S.validRival(rival) ? rival : 0, marks: 0, ticket: null, reason: null, starting: null };
    if (!enabled()) return Promise.resolve(no('off'));
    const m = match; return safe(() => start(m));
  }
  // at every throw. If the start of the match did not get through, the first two throws try again
  function mark() {
    if (!match) return 0;
    match.marks++;
    if (enabled() && match.marks <= 2 && !match.ticket && !match.starting && LATER.has(match.reason?.reason)) start(match);
    return match.marks;
  }

  // ---- personal best, on this device, also without Firebase. For the end of every game
  function finish({ frames, bonus = 0 } = {}) {
    const rival = match?.rival ?? 0;
    if (!S.validateFrames(frames).ok) return no('rejected', 'frames');
    if (!S.validBonus(bonus, rival)) return no('rejected', 'bonus');
    const score = S.scoreFrames(frames) + bonus, old = read('best'), newBest = !(old?.score >= score);
    if (newBest) write('best', { score, rival, at: now() });
    return { ok: true, score, rival, newBest };
  }
  const best = () => { const b = read('best'); return b ? { ok: true, ...b } : no('none'); };

  // ---- sending a score: first the game, then the name with the rows. Can be repeated at any point
  async function send(g) {
    const done = r => { if (!LATER.has(r.reason) && read('pending')?.t === g.t) write('pending', null); return r; };
    try {
      const uid = await signIn(), { fs, db } = await getDb(), ref = fs.doc(db, 'tickets', uid), time = () => now() + g.skew;
      const T = (await fs.getDoc(ref)).data();
      if (uid !== g.uid || T?.t.toMillis() !== g.t || time() - g.t > VALID) return done(no('rejected', 'expired'));
      if (!T.rolls) await fs.updateDoc(ref, { rolls: g.rolls, bonus: g.bonus, score: g.score });
      else if (T.score !== g.score || T.rolls.join() !== g.rolls.join()) return done(no('rejected', 'expired'));
      if (T.at && ((T.s || 0) !== (g.slot || 0) || T.name !== g.name)) g = { ...g, slot: T.s || 0, name: T.name, key: plain(T.name) };     // this game is on the board already, with that name
      const slot = g.slot || 0, boards = {}; let ids, improved = [];
      for (let turn = 0; ; turn++) {
        ids = S.boardIds(time());
        const row = id => fs.doc(db, 'boards', id, 's', S.rowId(uid, slot));
        await Promise.all(Object.entries(ids).map(async ([k, id]) => { boards[k] = (await fs.getDoc(row(id))).data() || null; }));
        if (T.at) break;                                              // an earlier try did arrive, only the answer got lost
        improved = Object.keys(ids).filter(k => !(boards[k]?.score >= g.score));
        if (!improved.length) break;
        const at = fs.serverTimestamp(), batch = fs.writeBatch(db), ms = time();
        batch.update(ref, { name: g.name, at, d: S.dayNumber(ms), w: S.weekNumber(ms), ...(slot && { s: slot }) });
        for (const k of improved) batch.set(row(ids[k]), { name: g.name, score: g.score, r: g.rival, at });
        try { await batch.commit(); } catch (e) {
          if (why(e).reason !== 'rejected') throw e;
          if (turn === 0 && S.boardIds(time()).day !== ids.day) continue;                                    // midnight came in between
          return done(no('name', 'server'));                          // the game was accepted, so it is the name: filter or ban
        }
        for (const k of improved) boards[k] = { score: g.score, name: g.name, r: g.rival };
        break;
      }
      const old = read('best'); if (boards.all && !(old?.score >= boards.all.score)) write('best', { score: boards.all.score, rival: boards.all.r, at: now() });
      done({ ok: true }); const list = places(); if (slot <= list.length) { list[slot] = { k: g.key ?? plain(g.name), n: g.name }; write('names', list); }
      for (const id of Object.values(ids)) { cache.delete(id); write('board-' + id, null); }
      // the place on each board. Nice to have: without an answer the score is still saved
      const best = {};
      await Promise.all(Object.entries(ids).map(async ([k, id]) => {
        const score = boards[k]?.score ?? null; let rank = null;
        if (score !== null) try { const n = (await within(fs.getCount(fs.query(fs.collection(db, 'boards', id, 's'), fs.where('score', '>', score), fs.limit(S.TOP))), 2500)).data().count; rank = n < S.TOP ? n + 1 : null; } catch { /* no rank */ }
        best[k] = { score, rank, improved: improved.includes(k) };
      }));
      return { ok: true, score: g.score, name: g.name, best };
    } catch (e) { return done(why(e)); }
  }
  const keep = r => LATER.has(r.reason) && read('pending') ? { ...r, kept: true } : r;
  async function submit({ name, frames, bonus = 0 } = {}) {
    const m = match; let n = check(name);
    if (!enabled()) return no('off');
    if (!n.ok) return no('name', n.detail);
    if (!m) return no('rejected', 'no-match');
    const f = finish({ frames, bonus }); if (!f.ok) return f;
    if (m.starting) await safe(() => m.starting);
    if (!m.ticket) return m.reason || no('slow');
    await first();
    n = place(name); if (!n.ok) return n;
    const g = { ...m.ticket, rival: m.rival, rolls: S.packRolls(frames), bonus, score: f.score, name: n.name, key: n.key, slot: n.slot };
    write('pending', g);
    return keep(await safe(() => inLine(() => send(g))));
  }
  function pending() { const p = read('pending'); return p && now() + p.skew - p.t < VALID ? { score: p.score, name: p.name, until: p.t + VALID - p.skew } : null; }
  async function retry() {
    if (!enabled()) return no('off');
    const g = read('pending'); if (!g) return no('none');
    if (!pending()) { write('pending', null); return no('rejected', 'expired'); }
    return keep(await safe(() => inLine(() => send(g))));
  }

  // ---- boards. rows is always filled, also when it fails: the last known board, and the regulars
  const cache = new Map(), busy = new Map();
  function rows(list) {
    const real = list.map(p => ({ house: false, name: p.name, score: p.score, note: '', rank: 1 + list.filter(q => q.score > p.score).length, rival: RIVALS[p.r % RIVALS.length] ?? null, me: own(p.id) }));
    return [...real, ...HOUSE].sort((a, b) => b.score - a.score || a.house - b.house);
  }
  async function board(which = 'all') {
    if (!enabled()) return { ...no('off'), rows: rows([]) };
    const id = S.boardIds(now())[which] || 'all', kept = cache.get(id) || read('board-' + id), known = Array.isArray(kept?.list) ? kept : null, age = now() - known?.at;
    if (age >= 0 && age < FRESH) return { ok: true, rows: rows(known.list) };
    if (!busy.has(id)) busy.set(id, (async () => {
      const { fs, db } = await getDb(), snap = await fs.getDocs(fs.query(fs.collection(db, 'boards', id, 's'), fs.orderBy('score', 'desc'), fs.limit(S.TOP)));
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => typeof d.name === 'string' && Number.isInteger(d.score)).map(d => ({ id: d.id, name: d.name, score: d.score, r: d.r }));
      const entry = { at: now(), list }, old = read('boards') || [];
      for (const k of old) if (!Object.values(S.boardIds(now())).includes(k)) write('board-' + k, null);     // yesterday's board
      write('boards', [...new Set([...old, id])].filter(k => Object.values(S.boardIds(now())).includes(k)));
      cache.set(id, entry); write('board-' + id, entry); return { ok: true };
    })().finally(() => busy.delete(id)));
    const r = await safe(() => busy.get(id));
    return r.ok ? { ok: true, rows: rows(cache.get(id)?.list || []) } : { ...r, stale: !!known, rows: rows(known?.list || []) };
  }

  function shareText(game) {
    const { score, rival } = game || {};
    const who = typeof rival === 'number' ? RIVALS[rival % RIVALS.length] : rival;
    return `I scored ${Number(score) || 0}${who ? ` against ${who}` : ''} in Gutter Funk. Your turn: ${config?.gameUrl || defaults.gameUrl}`;
  }
  const checkName = name => { const n = check(name); return n.ok ? n : no('name', n.detail); };
  // the last safety net: a mistake in here must not reach the game either
  const guard = f => (...a) => { try { const r = f(...a); return r instanceof Promise ? r.catch(why) : r; } catch (e) { return why(e); } };
  return { enabled, begin: guard(begin), mark: guard(mark), finish: guard(finish), submit: guard(submit), pending: guard(pending), retry: guard(retry),
    board: guard(board), prepare: guard(prepare), names: guard(names), place: guard(place), best: guard(best), shareText, checkName: guard(checkName) };
}

export const { enabled, begin, mark, finish, submit, pending, retry, board, prepare, names, place, best, shareText, checkName } = createLeaderboard();

// Short texts for the reasons, ready for on the screen
const NAMES = { short: 'Two letters or more, please', long: 'That name is too long. 16 is the limit', chars: "Letters, digits and . - _ ' ! & + only", bad: 'Not that name. Try another one', full: `This device has ${S.NAMES} names already. Pick one of those`, server: 'Not that name. Try another one' };
const TEXTS = { off: '', offline: 'The leaderboard is not reachable. The game does not mind', slow: 'The leaderboard is taking too long', closed: 'The leaderboard is closed for today', rate: 'Too busy right now. Try again later', rejected: 'This score was not accepted', none: '', error: 'The leaderboard tripped over something' };
export const explain = ({ reason, detail } = {}) => reason === 'name' ? NAMES[detail] || NAMES.bad : detail === 'expired' ? 'This game is too old to send, or a newer one was started' : TEXTS[reason] ?? '';
