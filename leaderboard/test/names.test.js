import test from 'node:test';
import assert from 'node:assert/strict';
import { checkName, squash } from '../shared/names.js';
import { rot13, server, start, hand, publish, MIN } from './helpers.js';

const GOOD = ("Scunthorpe|Dickens|Essex|Grasshopper|Kapitein|Assen|Hoera!|Hoera|Knikker|Knikkerbaan|Frank Anker|Smash It|Dirk Utrecht|Dick|Titan|T1T4N|Bass Player|" +
  "Peacock|Cockatoo|Hancock|Raccoon|Maine Coon|Therapist|The Rapper|Montenegro|Nigeria|Niger|Kutcher|Lulu|Pikachu|Catering|Canal|Kanaal|Analyst|Janus|" +
  "Manus|Document|Cucumber|Torpedo|Speedo|Saltwater|Athlete|Rapper|Grape|Sleet|Ignazio|Mongolia|Shiitake|Yoshitaka|Van Dyke|Kok|Kneukel|Remco|Zoë|Søren|" +
  "Łukasz|Müller|Işıl|Fuchs|Class of 88|Player 455|1337|Shenanigans|O'Brien|O’Brien|Anne-Marie|Jan & Piet|Je kunt het|Swank|Tycoon|Negeren|Heiloo|KEVIN|" +
  "GRANDMA HOOK|DJ BUTTERFINGERS|DUKE OF DUCK|OIL SLICK RICK|LADY SEVEN-TEN|SIR SPINS-A-LOT|THE LANDLORD|THE CHAIR|xXKevinXx|Alex|Max|Jip|Bo|Sussex|" +
  "Middlesex|Cumberland|Pakistan|Spicy|Fagel|Yakut|Rakuten|Popcorn|Homo sapiens|Kasper|Joost|Sanne|Fleur|T17|Strike!!!|Mr. T|Bowl 4 Fun|Push It|Class|" +
  "Pass It On|Sluter|Swat|Wat|Kitty|Akita|Hassan|Vasser|Tessa|Sasse|Kassa|Passie|Teun|Gek|Uckfield|Wouter|Anders|Bitcoin|Fukushima|Geilenkirchen|Pikant|" +
  "Penistone|Clitheroe|Cocktail|Shuttlecock|Arsenal|Marsepein|Basset|Assassin|Massage|Compassion|Titanic|Constitution|Night Owl|Snack Attack|" +
  "Big Lane Energy|Superman|Megatron|Denis|Mythical|Demo|Desmond|Big Ben|Mr Bean|De Pijp|Fatima|Deanna|Mr Asselbergs|Glass|Mass Effect|Bassie|Tita|Tito|" +
  "Lula|Homer|Sexton|Hoek|Slettebak").split('|');
// ROT13, like the lists themselves
const BAD = rot13("shpx|SHPX|s.h.p.x|s h p x|shhhhpx|sipx|s-h-p-x lbh|kKshpxKk|ks.h.p.xk|Süpx|ShPx123|s_px|shx|fu1g|fu!g|f u v g|fuvvvvg|Ovt Fuvg|ovt f.u.v.g|ohyyfuvg|" +
  "5uvg|a1ttre|a1tt3e|avttn|a!66re|ayttre|av99n|a v t t r e|avtttttre|o1gpu|oygpu|xhg|XHG|x.h.g|x h g|xhhg|xhhhhg|xig|xhg123|kKxhgKk|OvtXhg|xhgjvws|" +
  "Xhg Jvws|xnaxre|x4axre|xnax3e|xna xre|x-n-a-x-r-e|xnaxreyvwre|xnaxre!|ubre|u0re|u b r e|u0rera|ihvyr ubre|xybbgmnx|xy00gm4x|xy0bgmnx|glshf|grevatyvwre|" +
  "grevat|yhy|y h y|1hy|zbatbby|syvxxre|sy1xxre|artre|a3tre|avxxre|a1xxre|nff|4ff|n.f.f|nffff|nffubyr|n$$|@ff|qhzo nff|QhzoNff|ovt nff|OvtNff|fyrg|fy3g|" +
  "fyhg|5yhg|cravf|c3a1f|cra1f|qvpxurnq|Qvpx Urnq|phag|piag|p.h.a.g|p h a g|uvgyre|u1gyre|Uvgy3e|U v g y r e|urvy|anmv|a4mv|an mv|xxx|x.x.x|xxxx|xlf|encr|" +
  "e4cr|ubzb|arhx|a3hx|arhxra|ñvttre|aíttèe|xåaxre|f3k|n a n y|nany|4a4y|c0ea|cbea|ju0er|chffl|chffffl|sh!px|s!h!p!x|x!h!g|fuıg|pøpx|cnxv|fcvp|pu1ax|" +
  "snttbg|s4tt0g|snt|s n t|ergneq|e3gneq|qvyqb|q1yq0|crqb|c3qb|crqbsvry|c1rzry|gvrgra|trvy|gehg|ge.hg|fvrturvy|fvrt urvy|n|nopqrstuvwxyzabcd|<o>uv</o>|" +
  "n/o").split('|');
const word = rot13('shpx'), shift = (s, by) => [...s].map(c => String.fromCodePoint(c.charCodeAt(0) + by)).join('');
const TRICKS = [shift(word, 0xfee0), shift(word, 0x1d41a - 97), word.replace('c', '\u0441'), word[0] + '\u200b' + word.slice(1), '14 88', '1488', '14-88', '\u041a\u0430\u0442\u044f'];
const SHAPES = ['', ' ', 'a', '..', '---', 'abcdefghijklmnopq', '<b>x</b>', 'a/b', 'a\nb'.repeat(9), null, undefined, 7, {}, ['Ann']];

test('good names pass', () => { for (const n of GOOD) assert.equal(checkName(n).ok, true, n); });
test('bad names do not', () => { for (const n of [...BAD, ...TRICKS]) assert.equal(checkName(n).ok, false, n); });
test('impossible names do not', () => { for (const n of SHAPES) assert.equal(checkName(n).ok, false, String(n)); });
test('names are tidied', () => { assert.equal(checkName('  O\u2019Brien   Jr ').name, "O'Brien Jr"); assert.equal(checkName('a\nb').name, 'a b'); assert.equal(squash('K\u00e9vin !!'), 'kevin'); });

// the same names, straight at the rules, without the client in between
test('the rules agree with the page on every name', () => {
  const db = server(); start(db); db.time += 2 * MIN; assert.ok(hand(db).ok); const before = new Map(db.docs); let most = 0;
  const ask = name => { db.docs = new Map(before); const r = publish(db, name); most = Math.max(most, db.stats.expressions); return r.ok; };
  for (const n of GOOD) assert.equal(ask(checkName(n).name), true, n);
  for (const n of [...BAD, ...TRICKS, ...SHAPES.filter(n => n !== undefined), ' Ann', 'Ann ', 'A  nn', 'A\u00a0nn']) assert.equal(ask(n), false, String(n));
  assert.ok(most < 1000, String(most));
});

test('every pattern fits the limits of Google: 4,096 characters, 100 groups', async () => {
  const N = await import('../shared/names.js');
  for (const p of [N.PART, N.SHAPE, N.ALLOWED, ...N.WHOLE, ...N.FOLD.map(f => f[0])]) { assert.ok(p.length <= 4096, String(p.length)); assert.ok(p.split('(').length <= 100); }
});
