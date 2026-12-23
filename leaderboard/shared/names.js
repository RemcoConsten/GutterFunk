// Nickname check. The page uses it to be friendly, the Firestore rules use the same patterns to decide.
//
// The word lists are in ROT13 (every letter moved 13 places). That is not for safety. It only means that nobody who opens this
// file, or finds it with a search engine, gets a page full of slurs. To read or change a list, paste it into any ROT13 website,
// then run "npm run rules" and publish the new rules.

const rot13 = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split(' ');

// never fine, also with gaps and in the middle of other words
const ANYWHERE = rot13('shpx avttre avttn snttbg');
// never fine as a part of a word
const INSIDE = rot13('phag ovgpu xnaxre xybbgmnx glshf gvrshf uvgyre juber intvan ergneq qvyqb oybjwbo unaqwbo evzwbo pbpxfhpx qvpxurnq ovtqvpx zlqvpx' + ' ' +
  'fhpxnqvpx nffubyr nefrubyr qhzonff ohyyfuvg fuvgurnq qvcfuvg ubylfuvg crqbsvry crqbcuvy cnrqbcuvy cbeauho arbanmv ubybpnhfg' + ' ' +
  'nhfpujvgm tnfxnzre tnatonat znfgheong rwnphyng phzfubg pernzcvr ohggcyht onyyfnpx wvmm xhgjvws xhgxbc xhgubre xhgxvaq xhgznebx' + ' ' +
  'xhgubzb xhgwbbq xhgghex xhgmbbv grevatyvwre grevatubre grevatjvws grevatubaq ubrerambba ubrerawbat ubreraxvaq ubreraybcre' + ' ' +
  'cbxxrjvws cvwcfyrg zbrqrearhx irexenpug cvrzry yhyunaarf wbqraubaq mjnegwbrxry ebrgzbc fcyrrgbbt fvrturvy');
// only bad as a word on its own. "Assen", "Knikker", "Hoera" and "Peacock" are fine
const WORD = rot13('fuvg fuvgf fuvggl fuvggre fug shx shxf shxvat shxre shxxre spx spxvat spxre cuhpx cuhx shd pbpx pbpxf qvpxf phz phzf phzzvat' + ' ' +
  'phzfyhg nff nffrf nefr nfubyr nahf nany nanny gvg gvgf gvggvrf obbo obbof obbovrf frk cbea cbeab cravf cravfrf cravffra chffl' + ' ' +
  'chffvrf fyhg fyhgf fyhggl gjng gjngf jnax jnaxre jnaxref encr encrf encrq encvfg encvfgf snt sntf sntbg fcvp fcvpf puvax puvaxf' + ' ' +
  'pbba pbbaf xvxr xvxrf cnxv cnxvf tbbx tbbxf arteb artebf avtn avtnf avtf genaal genaavrf qlxr qlxrf gneq anmv anmvf urvy xxx xlf' + ' ' +
  'crqb crqbf cnrqb pyvg xhg xhhg xhgwr xhgwrf xhggra yhy yhyyra ubre ubrera ubregwr ubregwrf ubrevt fyrg fyrgwr fyrggra cvx cvxxra' + ' ' +
  'grevat arhx arhxra arhxre arhxg syvxxre syvxxref ubzb ubzbf avxxre avxxref artre artref artreva gehg grrs trvy trvyr zbatbby' + ' ' +
  'zbatbbygwr xxe xbyrer xnssre xnssref gvrg gvrgra orssra orsxhg');
// with a double letter these are, or look like, normal words
const SHORT = new Set(rot13('nany nffrf grevat ubzbf yhy cravf encr encrq encrf fyrg fyrgwr'));
// these may stick to a bad word without hiding it
const BEFORE = 'x+|big|fat|mr|de|my|dikke|vieze|vuile|stomme|super|mega', AFTER = 'x+|boy|lord|face|head|kop|hoofd';

export const NAME_MIN = 2, NAME_MAX = 16;

// ---- everything below is text for RE2, the pattern language of the Firestore rules: no look-ahead, no look-behind.
// Latin letters with or without accents, digits, single spaces and . _ - ' ! & +   Other alphabets are out: letters that
// only look like ours could not be checked, and the lettering of the game does not have them.
const CH = "[A-Za-z0-9\\x{c0}-\\x{d6}\\x{d8}-\\x{f6}\\x{f8}-\\x{17f}._'!&+-]";
export const SHAPE = `^${CH}+( ${CH}+)*$`;

// accents and special letters to plain ones, capitals too
export const FOLD = [['a', 'c0-c5 e0-e5 100-105'], ['ae', 'c6 e6'], ['c', 'c7 e7 106-10d'], ['d', 'd0 f0 10e-111'], ['e', 'c8-cb e8-eb 112-11b'], ['g', '11c-123'],
  ['h', '124-127'], ['i', 'cc-cf ec-ef 128-131'], ['ij', '132-133'], ['j', '134-135'], ['k', '136-138'], ['l', '139-142'], ['n', 'd1 f1 143-14b'],
  ['o', 'd2-d6 d8 f2-f6 f8 14c-151'], ['oe', '152-153'], ['r', '154-159'], ['s', '15a-161 17f'], ['ss', 'df'], ['t', '162-167'], ['th', 'de fe'],
  ['u', 'd9-dc f9-fc 168-173'], ['w', '174-175'], ['y', 'dd fd ff 176-178'], ['z', '179-17e']]
  .map(([to, codes]) => [`[${codes.split(' ').map(c => c.split('-').map(x => `\\x{${x}}`).join('-')).join('')}]`, to]);

// fine, although a bad word is in there
export const ALLOWED = 'scunthorpe|maine coon|van dyke|homo sapiens|cum laude';

const LEET = { a: 'a4', b: 'b8', e: 'e3', g: 'g69', i: 'i1!', l: 'l1', o: 'o0', s: 's5', t: 't7', u: 'uv', z: 'z2' };
const one = (c, more = '') => { const s = (LEET[c] || c) + more; return s.length > 1 ? `[${s}]` : s; };

// repeated letters count as one, gaps as nothing
const loose = (word, gap) => word.match(/(.)\1*/g).map(run => { const c = one(run[0], run[0] === 'i' ? 'ly' : ''); return (c + gap).repeat(run.length - 1) + c + '+'; }).join(gap);
// stretched letters are found too ("fuuuck"), except in words where a double letter makes another, normal word
const strict = word => {
  const careful = SHORT.has(word), parts = word.match(/(.)\1*/g);                  // careful: a letter once, or three times and more, but not twice
  const make = f => parts.map((run, i) => { const c = f(run[0], i); return run.length > 1 ? `${c} ?`.repeat(run.length - 1) + c + '+' : careful ? `${c}(?:${c}{2,})?` : c + '+'; }).join(' ?');
  if (word.length > 3) return make(c => one(c));
  // three letters: at most one digit, so that "Player 455" and "T17" stay possible
  return (parts.length < 3 ? [make(c => c)] : []).concat(parts.map((_, k) => make((c, i) => i === k ? one(c) : c))).join('|');
};
export const PART = `^.*(?:${[...ANYWHERE.map(w => loose(w, ' ?')), ...INSIDE.map(w => loose(w, ''))].join('|')}|(?:^|[^0-9])14 ?88(?:[^0-9]|$)).*$`;
// a word starts and ends where no letter touches it, also not with digits in between: "ass99" is a word, "T1T4N" is not
// Google allows 4,096 characters and 100 groups per pattern, so this is a list of patterns, with as few brackets as possible
const pack = (list, max) => list.reduce((l, w) => { const last = l.at(-1); if (last && last.length + w.length < max && (last + w).split('(').length < 90) l[l.length - 1] = last + '|' + w; else l.push(w); return l; }, []);
export const WHOLE = pack([...INSIDE, ...WORD].map(strict), 3800).map(part => `^(?:.* )?[0-9!]*(?:${BEFORE})?(?:${part})(?:${AFTER})?[0-9!]*(?: .*)?$`);

// ---- the same steps as nameOk() in the rules
const js = s => s.replace(/\\x\{/g, '\\u{'), RX = new Map();
const all = s => RX.get(s) || RX.set(s, new RegExp(js(s), 'gu')).get(s);
const matches = (s, re) => { const r = all(re); r.lastIndex = 0; return r.test(s); };
export const plain = name => FOLD.reduce((s, [re, to]) => s.replace(all(re), to), name).toLowerCase();
export const squash = name => plain(name).replace(/[^a-z0-9]+/g, '');      // the id of a document in "bans"
export function isClean(name) {
  const low = plain(name).replace(all(ALLOWED), ' ');
  return ![low.replace(/[^a-z0-9!]+/g, ' '), low.replace(/[^a-z0-9]+/g, ' ')].some(s => matches(s, PART) || WHOLE.some(w => matches(s, w)));
}

// { ok, name } with the tidied name, or { ok: false, detail: 'short' | 'long' | 'chars' | 'bad' }
export function checkName(input) {
  const no = detail => ({ ok: false, detail });
  if (typeof input !== 'string') return no('short');
  if (input.length > 200) return no('long');
  const name = input.normalize('NFKC').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim(), size = [...name].length;
  if (size < NAME_MIN) return no('short');
  if (size > NAME_MAX) return no('long');
  if (!matches(name, SHAPE)) return no('chars');
  if (!squash(name)) return no('short');
  return isClean(name) ? { ok: true, name } : no('bad');
}
