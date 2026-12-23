import { buildRules } from '../tools/build-rules.js';
import { FakeFirestore, NOW, Timestamp } from './rules-engine.js';
import * as S from '../shared/score.js';

export const RULES = buildRules();
export const MIN = 60e3;
export const STRIKES = [...Array(9)].map(() => [10]).concat([[10, 10, 10]]);
export const FIVES = [...Array(9)].map(() => [5, 5]).concat([[5, 5, 5]]);
export const GUTTER = [...Array(10)].map(() => [0, 0]);
export const OPEN = [...Array(10)].map(() => [3, 4]);                      // 70
export const rot13 = s => s.replace(/[a-z]/gi, c => { const b = c < 'a' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); });
export const server = opt => new FakeFirestore(RULES, opt);

// ---- the three requests, as an honest client sends them. "change" lets a test cheat with one of them
export const start = (db, uid = 'ann', rival = 0, data = {}) => db.commit(uid, [{ path: `tickets/${uid}`, data: { t: NOW, r: rival, ...data } }]);
export const hand = (db, frames = OPEN, bonus = 0, uid = 'ann', change = {}) =>
  db.commit(uid, [{ path: `tickets/${uid}`, merge: true, data: { rolls: S.packRolls(frames), bonus, score: S.scoreFrames(frames) + bonus, ...change } }]);
export function publish(db, name = 'Ann', { uid = 'ann', ticket = {}, row = {}, boards, rowOwner = uid, as = uid } = {}) {
  const T = db.data(`tickets/${uid}`), at = NOW;
  return db.commit(as, [{ path: `tickets/${uid}`, merge: true, data: { name, at, d: S.dayNumber(db.time), w: S.weekNumber(db.time), ...ticket } },
    ...(boards || Object.values(S.boardIds(db.time))).map(b => ({ path: `boards/${b}/s/${rowOwner}`, data: { name, score: T?.score, r: T?.r, at, ...row } }))]);
}
export function play(db, { uid = 'ann', frames = OPEN, bonus = 0, name = 'Ann', rival = 0, minutes = 3, boards } = {}) {
  start(db, uid, rival); db.time += minutes * MIN; const h = hand(db, frames, bonus, uid); return h.ok ? publish(db, name, { uid, boards }) : h;
}

// ---- the Firebase files for the browser, played by the engine above
export function fakeSdk(db, { uid = 'ann' } = {}) {
  const net = { mode: 'ok', calls: [], user: null, failAfter: null };
  const err = code => Object.assign(new Error(code), { code });
  const trip = async (what, f) => {
    net.calls.push(what);
    if (net.mode === 'offline') throw new TypeError('Failed to fetch');
    if (net.mode === 'hang') return new Promise(() => {});
    if (net.mode === 'closed') throw err('resource-exhausted');
    const r = f(); if (net.failAfter === what) { net.failAfter = null; throw new TypeError('Failed to fetch'); }   // it arrived, the answer did not
    return r;
  };
  const me = () => net.user?.uid ?? null, stop = r => { if (!r.ok) throw err('permission-denied'); return r; };
  const snap = (id, d) => ({ id, exists: () => !!d, data: () => d && Object.fromEntries(Object.entries(d)) });
  const q = (col, ...parts) => Object.assign({ col }, ...parts);
  const FILES = {
    app: { initializeApp: () => ({}) },
    auth: {
      initializeAuth: () => ({ authStateReady: async () => {}, get currentUser() { return net.user; } }),
      signInAnonymously: () => trip('signIn', () => ({ user: net.user = { uid } }))
    },
    'firestore-lite': {
      getFirestore: () => ({}), serverTimestamp: () => NOW, doc: (_, ...p) => ({ path: p.join('/'), id: p.at(-1) }), collection: (_, ...p) => p.join('/'),
      query: q, orderBy: () => ({}), where: (f, o, above) => ({ above }), limit: n => ({ limit: n }),
      getDoc: ref => trip('get ' + ref.path, () => snap(ref.id, stop(db.get(me(), ref.path)).data)),
      getDocs: x => trip('list ' + x.col, () => ({ docs: stop(db.list(me(), x.col, x.limit)).rows.map(({ id, ...d }) => snap(id, d)) })),
      getCount: x => trip('count', () => { const n = stop(db.list(me(), x.col, x.limit, x.above)).rows.length; return { data: () => ({ count: n }) }; }),
      setDoc: (ref, data) => trip('set', () => stop(db.commit(me(), [{ path: ref.path, data }]))),
      updateDoc: (ref, data) => trip('update', () => stop(db.commit(me(), [{ path: ref.path, data, merge: true }]))),
      writeBatch: () => { const ops = []; return { set: (r, data) => ops.push({ path: r.path, data }), update: (r, data) => ops.push({ path: r.path, data, merge: true }), commit: () => trip('batch', () => stop(db.commit(me(), ops))) }; }
    }
  };
  net.load = async f => { net.calls.push('load ' + f); if (net.mode === 'blocked') throw new TypeError('Failed to fetch dynamically imported module'); if (net.mode === 'hang') return new Promise(() => {}); return FILES[f]; };
  return net;
}
export const fakeStorage = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k), m }; };
export { NOW, Timestamp, S };
