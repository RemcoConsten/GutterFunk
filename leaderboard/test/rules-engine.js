// A small stand-in for the Firestore server, for the part of the rules language that our rules use.
// It is NOT Google's emulator: it was written from the public documentation. It counts expressions the pessimistic way
// (every operator, call, name and literal is one), because the real limit is 1,000 per request.
export class Timestamp { constructor(ms) { this.ms = ms; } toMillis() { return this.ms; } }
export class Float { constructor(v) { this.v = v; } }                       // 187.0: a number, but not an int
class Path { constructor(parts) { this.parts = parts; } toString() { return this.parts.join('/'); } }
export const NOW = Symbol('serverTimestamp');
class Diff { constructor(m, o) { this.keys = new Keys(...Object.keys({ ...m, ...o }).filter(k => !(Object.hasOwn(m, k) && Object.hasOwn(o, k) && same(m[k], o[k])))); } }
class Keys extends Array {}
class Denied extends Error {}
const fail = m => { throw new Denied(m); };

// ---- reading the rules
function lex(src) {
  const re = /\s+|\/\/[^\n]*|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(&&|\|\||[=!<>]=|\$\(|[-+*/%<>!?:.,;(){}[\]=])/gy, out = [];
  let m, at = 0;
  while (at < src.length) {
    re.lastIndex = at; m = re.exec(src); if (!m) throw Error('cannot read rules at: ' + src.slice(at, at + 40)); at = re.lastIndex;
    if (m[1]) out.push({ t: 'num', v: Number(m[1]) }); else if (m[2]) out.push({ t: 'id', v: m[2] });
    else if (m[3]) out.push({ t: 'str', v: m[3].slice(1, -1).replace(/\\(.)/g, (_, c) => /[\\'"]/.test(c) ? c : fail('escape \\' + c)) });
    else if (m[4]) out.push({ t: 'op', v: m[4] });
  }
  return out;
}
const PREC = { '||': 1, '&&': 2, '==': 3, '!=': 3, '<': 4, '>': 4, '<=': 4, '>=': 4, in: 4, is: 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
export function parse(src) {
  const T = lex(src); let i = 0;
  const is = v => T[i]?.t !== 'str' && T[i]?.v === v, eat = v => is(v) && !!++i, need = v => eat(v) || fail2(v), fail2 = v => { throw Error(`expected ${v}, got ${T[i]?.v} (token ${i})`); };
  const id = () => T[i].t === 'id' ? T[i++].v : fail2('a name');
  const args = end => { const a = []; while (!eat(end)) { a.push(expr()); if (!is(end)) need(','); } return a; };
  const expr = () => { const c = bin(1); if (!eat('?')) return c; const a = expr(); need(':'); return { k: '?', c, a, b: expr() }; };
  function bin(p) { let l = un(); for (;;) { const o = T[i]?.t !== 'str' && T[i]?.v, q = Object.hasOwn(PREC, o) && PREC[o]; if (!q || q < p) return l; i++; l = o === 'is' ? { k: 'is', l, type: id() } : { k: o === '&&' || o === '||' ? o : 'bin', o, l, r: bin(q + 1) }; } }
  function un() { if (eat('!')) return { k: '!', e: un() }; if (eat('-')) return { k: 'neg', e: un() }; return post(prim()); }
  function post(e) { for (;;) { if (eat('.')) { const n = id(); e = eat('(') ? { k: 'method', e, n, a: args(')') } : { k: 'get', e, n }; } else if (eat('[')) { e = { k: 'index', e, i: expr() }; need(']'); } else return e; } }
  function prim() {
    const t = T[i];
    if (t.t === 'num' || t.t === 'str') { i++; return { k: 'lit', v: t.v }; }
    if (eat('(')) { const e = expr(); need(')'); return e; }
    if (eat('[')) return { k: 'list', a: args(']') };
    if (is('/')) { const a = []; while (eat('/')) { if (eat('$(')) { a.push(expr()); need(')'); } else a.push({ k: 'lit', v: id() }); } return { k: 'path', a }; }
    const n = id(); if (n === 'true' || n === 'false' || n === 'null') return { k: 'lit', v: { true: true, false: false, null: null }[n] };
    return eat('(') ? { k: 'call', n, a: args(')') } : { k: 'var', n };
  }
  function matchPath() { const a = []; while (eat('/')) { if (eat('{')) { a.push({ v: id() }); need('}'); } else a.push(id()); } return a; }
  function block() {
    const b = { fn: {}, allow: [], sub: [] };
    while (!eat('}')) {
      if (eat('function')) { const n = id(), p = [], lets = []; need('('); while (!eat(')')) { p.push(id()); eat(','); } need('{'); while (eat('let')) { const v = id(); need('='); lets.push([v, expr()]); need(';'); } need('return'); b.fn[n] = { p, lets, e: expr() }; eat(';'); need('}'); }
      else if (eat('match')) { const path = matchPath(); need('{'); b.sub.push({ path, ...block() }); }
      else if (eat('allow')) { const m = [id()]; while (eat(',')) m.push(id()); need(':'); need('if'); b.allow.push({ m, e: expr() }); need(';'); }
      else fail2('function, match or allow');
    }
    return b;
  }
  need('rules_version'); need('='); if (T[i++].v !== '2') throw Error('version'); need(';'); need('service'); id(); need('.'); id(); need('{');
  const root = block(); if (i !== T.length) throw Error('text after the end'); return root;
}

// ---- running them
const num = v => typeof v === 'number' ? v : v instanceof Float ? v.v : null;
const same = (a, b) => num(a) !== null && num(b) !== null ? num(a) === num(b) : a instanceof Timestamp && b instanceof Timestamp ? a.ms === b.ms
  : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b;
const isMap = v => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
const rx = new Map();
function re2(s, whole) {
  const key = whole + s; if (rx.has(key)) return rx.get(key);
  if (/\(\?[=!<]|\\[1-9]/.test(s)) throw Error('not RE2: ' + s.slice(0, 60));
  const r = new RegExp(whole ? `^(?:${s.replace(/\\x\{/g, '\\u{')})$` : s.replace(/\\x\{/g, '\\u{'), 'gu'); rx.set(key, r); return r;
}
const METHODS = {
  string: { size: s => [...s].length, lower: s => s.toLowerCase(), matches: (s, r) => { const q = re2(r, true); q.lastIndex = 0; return q.test(s); }, replace: (s, r, to) => s.replace(re2(r, false), () => to) },
  list: { size: l => l.length, hasOnly: (l, o) => l.every(x => o.some(y => same(x, y))) },
  map: { size: m => Object.keys(m).length, diff: (m, o) => new Diff(m, o) }, diff: { affectedKeys: d => d.keys }, keys: { hasOnly: (k, l) => k.every(x => l.includes(x)) }, time: { toMillis: t => t.ms }
};
const TYPES = { int: v => Number.isInteger(v), string: v => typeof v === 'string', list: Array.isArray };
const typeName = v => typeof v === 'string' ? 'string' : v instanceof Keys ? 'keys' : v instanceof Diff ? 'diff' : Array.isArray(v) ? 'list' : v instanceof Timestamp ? 'time' : isMap(v) ? 'map' : 'other';

export class FakeFirestore {
  // inline: count as if arguments were worked out again at every use, the worst way the real server could do it
  constructor(rules, { inline = false } = {}) { this.root = parse(rules); this.docs = new Map(); this.inline = inline; this.time = Date.UTC(2026, 11, 23, 12); this.stats = {}; }
  data(path) { return this.docs.get(path); }

  #check(method, path, ctx) {                                                  // one operation of a request
    const parts = path.split('/'), full = ['databases', '(default)', 'documents', ...parts];
    const walk = (node, rest, fns, vars) => {
      const f = { ...fns, ...node.fn };
      if (!rest.length) for (const a of node.allow) if (a.m.includes(method)) { try { if (this.#eval(a.e, { ...ctx, fns: f, vars, depth: 0 }) === true) return true; } catch (e) { if (!(e instanceof Denied)) throw e; ctx.why.push(e.message); } }
      return node.sub.some(s => { if (s.path.length > rest.length) return false; const v = { ...vars }; return s.path.every((p, i) => typeof p === 'string' ? p === rest[i] : (v[p.v] = () => rest[i], true)) && walk(s, rest.slice(s.path.length), f, v); });
    };
    return walk(this.root, full, {}, {});
  }
  #eval(n, c) {
    if (++c.count.n > 1000 && !this.unlimited) fail('more than 1000 expressions');
    const ev = x => this.#eval(x, c), bool = v => typeof v === 'boolean' ? v : fail('not a boolean');
    switch (n.k) {
      case 'lit': return n.v;
      case 'var': return n.n === 'request' ? c.request : n.n === 'resource' ? c.resource : Object.hasOwn(c.vars, n.n) ? c.vars[n.n]() : fail('unknown ' + n.n);
      case 'list': return n.a.map(ev);
      case 'path': return new Path(n.a.map(x => { const v = ev(x); return typeof v === 'string' && v !== '' ? v : fail('bad path'); }));
      case '?': return bool(ev(n.c)) ? ev(n.a) : ev(n.b);
      case '!': return !bool(ev(n.e));
      case 'neg': return -num(ev(n.e));
      case '&&': case '||': {                                                  // an error on one side does not matter if the other side decides
        const stop = n.k === '||'; let err; for (const s of [n.l, n.r]) { try { if (bool(ev(s)) === stop) return stop; } catch (e) { if (!(e instanceof Denied)) throw e; err ??= e; } } if (err) throw err; return !stop;
      }
      case 'is': return (TYPES[n.type] || fail('type ' + n.type))(ev(n.l));
      case 'get': { const o = ev(n.e); return isMap(o) && Object.hasOwn(o, n.n) ? o[n.n] : fail('no field ' + n.n); }
      case 'index': { const o = ev(n.e), i = ev(n.i); return Array.isArray(o) && Number.isInteger(i) && i >= 0 && i < o.length ? o[i] : fail('no item ' + i); }
      case 'method': { const o = ev(n.e), a = n.a.map(ev), m = METHODS[typeName(o)]?.[n.n]; return m ? m(o, ...a) : fail(`no ${n.n}() on ${typeName(o)}`); }
      case 'bin': {
        const a = ev(n.l), b = ev(n.r); if (n.o === '==') return same(a, b); if (n.o === '!=') return !same(a, b); if (n.o === 'in') return Array.isArray(b) ? b.some(x => same(a, x)) : isMap(b) && typeof a === 'string' ? Object.hasOwn(b, a) : fail('in');
        if (n.o === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
        const x = num(a), y = num(b); if (x === null || y === null) fail(`${n.o} on ${typeName(a)}`);
        if ('<>=<='.includes(n.o)) return { '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y }[n.o];
        const v = { '+': x + y, '-': x - y, '*': x * y }[n.o]; return a instanceof Float || b instanceof Float ? new Float(v) : v;
      }
      case 'call': {
        if (n.n === 'string') return String(ev(n.a[0]));
        if (n.n === 'exists' || n.n === 'getAfter') {
          const p = ev(n.a[0]).parts.slice(3).join('/'); c.access.add(n.n + p); if (c.access.size > 20) fail('too many documents');
          if (n.n === 'exists') return this.docs.has(p); const d = c.after.get(p); return d ? { data: d } : fail('no document');
        }
        const f = c.fns[n.n]; if (!f) throw Error('unknown function ' + n.n); if (c.depth >= 10) fail('too deep'); if (f.lets.length > 10) throw Error('too many lets');
        const vars = { ...c.vars }; f.p.forEach((p, i) => { if (this.inline) vars[p] = () => this.#eval(n.a[i], c); else { const v = ev(n.a[i]); vars[p] = () => v; } });
        const inner = { ...c, vars, depth: c.depth + 1 }; f.lets.forEach(([k, e]) => { const v = this.#eval(e, inner); vars[k] = () => v; }); return this.#eval(f.e, inner);
      }
    }
    throw Error('unknown node ' + n.k);
  }
  #ctx(auth, extra) { return { request: { auth: auth ? { uid: auth } : null, time: new Timestamp(this.time), ...extra }, resource: null, count: { n: 0 }, access: new Set(), why: [], after: this.docs }; }

  // ops: [{ path, data, merge }]. All or nothing, like a real batch
  commit(auth, ops) {
    const c = this.#ctx(auth), after = new Map(this.docs), todo = [];
    for (const { path, data, merge } of ops) {
      const set = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v === NOW ? c.request.time : v])), old = this.docs.get(path);
      if (merge && !old) return { ok: false, why: ['no document to update'] };
      const next = merge ? { ...after.get(path), ...set } : set; after.set(path, next); todo.push([path, old, next]);
    }
    const ok = todo.every(([path, old, next]) => this.#check(old ? 'update' : 'create', path, { ...c, after, request: { ...c.request, resource: { data: next } }, resource: old ? { data: old } : null }));
    this.stats = { expressions: c.count.n, documents: c.access.size };
    if (ok) this.docs = after; return { ok, why: c.why };
  }
  remove(auth, path) { return this.#check('delete', path, { ...this.#ctx(auth), resource: { data: this.docs.get(path) } }); }
  get(auth, path) { return this.#check('get', path, { ...this.#ctx(auth), resource: this.docs.has(path) ? { data: this.docs.get(path) } : null }) ? { ok: true, data: this.docs.get(path) } : { ok: false }; }
  list(auth, col, limit, above = -Infinity) {
    const c = this.#ctx(auth); c.request.query = { limit: limit ?? null };
    if (!this.#check('list', col + '/x', c)) return { ok: false };
    const rows = [...this.docs].filter(([p]) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/')).map(([p, d]) => ({ id: p.split('/').at(-1), ...d })).filter(d => d.score > above);
    return { ok: true, rows: rows.sort((a, b) => b.score - a.score || (a.id < b.id ? 1 : -1)).slice(0, limit) };
  }
}
