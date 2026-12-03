// Focused assert-based check for the portal course cards.
// Verifies against the REAL portal.js source and the exact flat-paper design
// (course-card-flat.html / TEACHING-PORTAL-STYLE-GUIDE.md §۵):
//   1. one <a class="course"> wrapping a .card sheet, no nested links
//   2. accent comes from centers.json (first center) through --center
//   3. ribbon tab (graduation cap + center name), head, 3px line, one-line desc, tags
//   4. the curl, ribbon, fillet and size rules live in portal.css
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const js = readFileSync(path.join(here, '..', 'assets', 'portal.js'), 'utf8');
const css = readFileSync(path.join(here, '..', 'assets', 'portal.css'), 'utf8');

let failed = 0;
const check = (name, cond) => {
  if (cond) console.log(`ok - ${name}`);
  else { failed += 1; console.error(`FAIL - ${name}`); }
};

// Extract real function/const sources by their top-level closing brace/semicolon.
const grab = (name) => {
  const m = js.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n\\}`));
  if (!m) throw new Error(`cannot extract function ${name} from portal.js`);
  return m[0];
};
const grabConst = (name) => {
  const m = js.match(new RegExp(`const ${name} = [\\s\\S]*?;\\n`));
  if (!m) throw new Error(`cannot extract const ${name} from portal.js`);
  return m[0];
};

// Minimal DOM stub covering what courseCard uses.
function makeEl(tag) {
  return {
    tag,
    children: [],
    attrs: {},
    style: {
      _v: {},
      setProperty(k, v) { this._v[k] = v; },
      getPropertyValue(k) { return this._v[k]; },
    },
    set className(v) { this.attrs.class = v; },
    get className() { return this.attrs.class; },
    set href(v) { this.attrs.href = v; },
    get href() { return this.attrs.href; },
    set textContent(v) { this.children.push({ tag: '#text', text: String(v), children: [], attrs: {} }); },
    appendChild(n) { this.children.push(n); return n; },
    append(...ns) { this.children.push(...ns); },
    setAttribute(k, v) { this.attrs[k] = v; },
    insertAdjacentHTML(_pos, html) {
      const tag = (html.match(/^\s*<(\w+)/) || [])[1] || '#html';
      const node = makeEl(tag);
      for (const m of html.matchAll(/([\w-]+)="([^"]*)"/g)) node.attrs[m[1]] = m[2];
      this.children.push(node);
    },
  };
}
const doc = { createElement: makeEl, createTextNode: (t) => ({ tag: '#text', text: t, children: [], attrs: {} }) };

const registry = {
  centers: [
    { id: 'shahed', title: { fa: 'دانشگاه شاهد', en: 'Shahed University' }, color: '#0f766e' },
    { id: 'jd-sharif', title: { fa: 'جهاد دانشگاهی صنعتی شریف', en: 'JD Sharif' },
      shortTitle: { fa: 'جهاد شریف', en: 'JD Sharif' }, color: '#1d4ed8' },
  ],
};
const course = {
  id: 'machine-learning',
  url: '/courses/machine-learning/',
  title: { fa: 'یادگیری ماشین', en: 'Machine Learning' },
  summary: { fa: 'خلاصهٔ دوره', en: 'Course summary' },
  centers: ['jd-sharif', 'shahed'],
  locales: ['fa', 'en'],
  lessonCount: 3,
  tags: ['یادگیری ماشین', 'علم داده'],
};

// Real centerOf + courseCard; module-level helpers (state/t/num/I18N) stubbed.
const courseCard = new Function(
  'document', 'registry', 'state', 't', 'I18N', 'num',
  `${grabConst('CARD_MARK')}\n${grabConst('TAB_MARK')}\n${grab('centerOf')}\n${grab('courseCard')}\nreturn courseCard;`,
)(doc, registry, { lang: 'fa' }, () => '', { fa: { levels: {} } }, String);

const card = courseCard(course);

const walkTags = (node, tag, out = []) => {
  for (const child of node.children) {
    if (child.tag === tag) out.push(child);
    walkTags(child, tag, out);
  }
  return out;
};
const walkClass = (node, cls, out = []) => {
  for (const child of node.children) {
    if (child.className === cls) out.push(child);
    walkClass(child, cls, out);
  }
  return out;
};
const textOf = (node) => node.children.map((c) => (c.tag === '#text' ? c.text : textOf(c))).join('');

check('card is one anchor with class .course', card.tag === 'a' && card.className === 'course');
check('card href is the course URL', card.href === course.url);
check('no nested links inside the card', walkTags(card, 'a').length === 0);
check('accent data comes from the first center color',
  card.style._v['--center'] === '#1d4ed8');

const sheets = walkClass(card, 'card');
check('anchor wraps one .card sheet', sheets.length === 1);
const sheet = sheets[0];

const tabs = walkClass(sheet, 'tab');
check('ribbon tab exists', tabs.length === 1);
check('ribbon carries the graduation-cap SVG', walkTags(tabs[0], 'svg').length === 1);
check('ribbon shows the primary center name in accent',
  textOf(tabs[0]) === 'جهاد شریف');

const heads = walkClass(sheet, 'head');
check('head row exists', heads.length === 1);
const title = walkClass(heads[0], 'title')[0];
check('title renders the localized course title', textOf(title) === 'یادگیری ماشین');
const icons = walkTags(heads[0], 'svg');
check('head has the 50px decorative icon', icons.length === 1 && icons[0].className === 'icon');
check('decorative icon is aria-hidden', icons[0].attrs['aria-hidden'] === 'true');

const lines = walkTags(sheet, 'hr').filter((n) => n.className === 'line');
check('3px accent line is present and decorative',
  lines.length === 1 && lines[0].attrs['aria-hidden'] === 'true');

const descs = walkClass(sheet, 'desc');
check('one-line description renders the summary', textOf(descs[0]) === 'خلاصهٔ دوره');

const tagLists = walkClass(sheet, 'tags');
check('tags are a list pinned into the card', tagLists.length === 1);
check('tags render as pills', tagLists[0].children.length === 2
  && tagLists[0].children.every((li) => li.tag === 'li'));

// CSS: exact geometry, ribbon fillets and a single accent variable.
check('accent is one variable (--c2)', /--c2:/.test(css) && !/--badge-color/.test(css));
check('old card classes are gone', !/\.course-card/.test(css));
check('card radius token is 15px', /--r:\s*\.9375rem/.test(css));
check('fillet token is 16px and tab is 40px',
  /--f:\s*1rem/.test(css) && /--tab-h:\s*2\.5rem/.test(css));
check('card is 480px max and 240px min',
  /max-inline-size:\s*30rem/.test(css) && /min-block-size:\s*15rem/.test(css));
check('grid keeps two 30rem tracks with even spacing',
  /grid-template-columns:\s*repeat\(2, minmax\(0, 30rem\)\)/.test(css)
  && /justify-content:\s*space-evenly/.test(css));
check('course title is 1.5rem and description 0.96rem',
  /\.title\s*\{[^}]*font-size:\s*1\.5rem/.test(css)
  && /\.desc\s*\{[^}]*font-size:\s*\.96rem/.test(css));
check('description is a single truncated line',
  /\.desc\s*\{[^}]*white-space:\s*nowrap/.test(css)
  && /\.desc\s*\{[^}]*text-overflow:\s*ellipsis/.test(css));
check('tags are pinned to the card bottom', /\.tags\s*\{[^}]*margin:\s*auto 0 0/.test(css));
check('ribbon has its own flat background (no accent gradient)',
  /\.tab\s*\{[^}]*background:\s*var\(--tab\)/.test(css));
check('accent is mixed to stay readable on the ribbon',
  /color-mix\(in srgb, var\(--center, #5b2be0\) 90%, black\)/.test(css)
  && /color-mix\(in srgb, var\(--center, #8d73ff\) 50%, white\)/.test(css));
check('curled-corner shadows use 16px offset', /box-shadow:\s*0 16px 14px var\(--curl\)/.test(css));
check('ribbon radius is --r 0 --f 0', /border-radius:\s*var\(--r\) 0 var\(--f\) 0/.test(css));
check('ribbon fillets are radial gradients in the ribbon color',
  /radial-gradient\(circle at 100% 100%/.test(css) && /var\(--tab\)/.test(css));
check('paper fills are noise over the paper gradient',
  css.includes('feTurbulence') && /linear-gradient\(165deg, var\(--paper-top\), var\(--paper\)\)/.test(css));
check('reduced motion removes the hover lift',
  /prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.course:hover\s*\{\s*transform:\s*none/.test(css));

process.exit(failed ? 1 : 0);
