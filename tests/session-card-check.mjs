// Focused assert-based check for the course lesson/session cards.
// Verifies against the REAL course.js source (ai-bme-intro prototype) and the seven repos:
//   1. empty lessons keep the empty state and render no cards
//   2. two lessons render numbered li.session > a.card sheets linked to built pages (RTL/Farsi)
//   3. ai-bme-intro course.json registers the ten imported lessons with existing files
//   4. course.css carries the exact flat-paper session treatment and a course-local accent
//   5. the seven prototypes are identical except their per-course --session-accent
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const ws = path.resolve(here, '..', '..');
const COURSES = ['ai-bme-intro', 'electric-electronic-circuits', 'english-for-bme', 'spr',
  'machine-learning', 'deep-learning', 'python-for-datascience'];

let failed = 0;
const check = (name, cond) => {
  if (cond) console.log(`ok - ${name}`);
  else { failed += 1; console.error(`FAIL - ${name}`); }
};

const read = (p) => readFileSync(path.join(ws, p), 'utf8');
const js = read('ai-bme-intro/assets/course.js');
const css = read('ai-bme-intro/assets/course.css');

const grab = (name) => {
  const m = js.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n\\}`));
  if (!m) throw new Error(`cannot extract function ${name} from course.js`);
  return m[0];
};
const grabConst = (name) => {
  const m = js.match(new RegExp(`const ${name} = [\\s\\S]*?;\\n`));
  if (!m) throw new Error(`cannot extract const ${name} from course.js`);
  return m[0];
};

// Minimal DOM stub covering what renderCourse uses.
function makeEl(tag) {
  return {
    tag, children: [], attrs: {}, hidden: false,
    set className(v) { this.attrs.class = v; },
    get className() { return this.attrs.class; },
    set textContent(v) { this.children.push({ tag: '#text', text: String(v), children: [], attrs: {} }); },
    set innerHTML(v) { if (v === '') this.children.length = 0; },
    appendChild(n) { this.children.push(n); return n; },
    setAttribute(k, v) { this.attrs[k] = v; },
  };
}
const els = {};
const doc = { createElement: makeEl, querySelector: (sel) => els[sel] || (els[sel] = makeEl(sel)) };

const course = {
  id: 'ai-bme-intro',
  title: { fa: 'مقدمهٔ هوش مصنوعی', en: 'Intro to AI' },
  summary: { fa: 'خلاصهٔ دوره', en: 'Course summary' },
  lessons: [],
};
const state = { lang: 'fa', course };
const I18N = new Function(`${grabConst('I18N')}\nreturn I18N;`)();
const t = (key, vars) => {
  let text = (I18N[state.lang] || I18N.fa)[key] ?? key;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, value);
  return text;
};
const num = (n, lang) => (lang === 'fa'
  ? String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
  : String(n));
const courseText = (field) => state.course[field][state.lang] || state.course[field].fa || '';

const renderCourse = new Function(
  'document', 'state', 't', 'num', 'courseText',
  `const $ = (sel) => document.querySelector(sel);\n${grabConst('lessonHref')}${grab('renderCourse')}\nreturn renderCourse;`,
)(doc, state, t, num, courseText);

const textOf = (node) => node.children.map((c) => (c.tag === '#text' ? c.text : textOf(c))).join('');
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

// 1. Empty lessons: the empty state stays and no cards are produced.
renderCourse();
check('empty lessons keep the empty state visible', els['#lessons-empty'].hidden === false);
check('empty lessons render no cards', els['#lessons'].children.length === 0);

// 2. Two populated lessons: numbered paper cards linked to built pages, RTL/Farsi rendering.
course.lessons = [
  { id: '01-introduction', title: { fa: 'مقدمهٔ هوش مصنوعی', en: 'Introduction to AI' },
    summary: { fa: 'تعریف هوش مصنوعی و جایگاه آن.', en: 'Defining AI.' },
    file: 'lessons/01-introduction.md', format: 'markdown' },
  { id: '02-pattern-recognition', title: { fa: 'شناسایی الگو', en: 'Pattern Recognition' },
    summary: { fa: 'مرور مرحله‌های تشخیص الگو.', en: 'Stages of pattern recognition.' },
    file: 'lessons/02-pattern-recognition.md', format: 'markdown' },
];
renderCourse();
const list = els['#lessons'];
const cards = list.children;
check('two lessons render two session cards', cards.length === 2);
check('cards are li.session', cards.every((c) => c.tag === 'li' && c.className === 'session'));
check('session cards are links, one anchor per card', walkTags(list, 'a').length === 2);
check('empty state hidden when lessons exist', els['#lessons-empty'].hidden === true);

const sheets = cards.map((c) => c.children[0]);
check('each card is one .card sheet', sheets.every((s) => s.className === 'card'));
check('each sheet is an anchor to its built page',
  sheets.every((s) => s.tag === 'a' && typeof s.attrs.href === 'string'));
check('card href swaps .md for the built .html route',
  sheets[0].attrs.href === 'lessons/01-introduction.html'
  && sheets[1].attrs.href === 'lessons/02-pattern-recognition.html');
check('sheet minimum height matches the course card (240px)',
  /min-block-size:\s*15rem/.test(css));
check('sheets fill their grid row evenly', /\.card\s*\{[^}]*block-size:\s*100%/.test(css));
check('linked card keeps the paper look', /a\.card\s*\{[^}]*text-decoration:\s*none/.test(css));

const nums = sheets.map((s) => walkClass(s, 'num')[0]);
check('cards have a number ribbon (.num)', nums.every(Boolean));
check('ribbon shows only the localized number, no «جلسه»',
  textOf(nums[0]) === '۱' && !textOf(nums[0]).includes('جلسه'));
check('number ribbon keeps a localized aria-label',
  nums[0].attrs['aria-label'] === I18N.fa.sessionLabel.replace('{n}', '۱'));
check('number ribbon is exposed as a labelled image',
  nums[0].attrs.role === 'img');
check('titles render in Farsi (RTL default)',
  walkClass(sheets[0], 'title').map(textOf)[0] === 'مقدمهٔ هوش مصنوعی');
check('accent line is a decorative hr',
  walkTags(sheets[0], 'hr').filter((n) => n.className === 'line')[0]?.attrs['aria-hidden'] === 'true');
check('descriptions render the localized summary',
  textOf(walkClass(sheets[0], 'desc')[0]) === 'تعریف هوش مصنوعی و جایگاه آن.');

// Same cards in English (LTR switch): Latin digits, localized titles and labels.
state.lang = 'en';
renderCourse();
const enNums = walkClass(els['#lessons'], 'num');
check('English mode renders Latin digits and localized label',
  textOf(enNums[0]) === '1'
  && enNums[0].attrs['aria-label'] === I18N.en.sessionLabel.replace('{n}', '1'));
check('English mode renders the en title',
  walkClass(els['#lessons'], 'title').map(textOf)[0] === 'Introduction to AI');
state.lang = 'fa';

// 3. Manifest: ai-bme-intro registers the ten imported lessons with existing files.
const manifest = JSON.parse(read('ai-bme-intro/course.json'));
check('manifest registers the ten imported lessons',
  Array.isArray(manifest.lessons) && manifest.lessons.length === 10);
for (const lesson of manifest.lessons) {
  check(`lesson ${lesson.id}: stable id`, /^[a-z0-9-]+$/.test(lesson.id));
  check(`lesson ${lesson.id}: localized title`,
    typeof lesson.title?.fa === 'string' && typeof lesson.title?.en === 'string');
  check(`lesson ${lesson.id}: localized summary`,
    typeof lesson.summary?.fa === 'string' && typeof lesson.summary?.en === 'string');
  check(`lesson ${lesson.id}: file under lessons/*.md`, /^lessons\/[a-z0-9_-]+\.md$/.test(lesson.file));
  check(`lesson ${lesson.id}: format markdown`, lesson.format === 'markdown');
  check(`lesson ${lesson.id}: file exists`, existsSync(path.join(ws, 'ai-bme-intro', 'docs', lesson.file)));
}

// 4. CSS: exact flat-paper session treatment with a course-local accent.
check('session accent is a course-local light-dark token', /--session-accent:\s*light-dark\(/.test(css));
check('session accent is not derived from center colors',
  !['#0f766e', '#1d4ed8'].some((c) => css.includes(c)));
check('paper surface tokens present', css.includes('--paper-top') && css.includes('--paper-edge'));
check('card radius is 15px and fillet 16px',
  /--r:\s*\.9375rem/.test(css) && /--f:\s*1rem/.test(css));
check('curled-corner shadow treatment on .session', /\.session::before/.test(css)
  && /box-shadow:\s*0 16px 14px var\(--curl\)/.test(css));
check('mirrored ribbon radius is 0 --r 0 --f', /border-radius:\s*0 var\(--r\) 0 var\(--f\)/.test(css));
check('ribbon fillets are radial gradients in the ribbon color',
  /radial-gradient\(circle at 0 100%/.test(css) && /var\(--tab\)/.test(css));
check('number and line actually use the course-local accent',
  /\.num b\s*\{[^}]*color:\s*var\(--session-accent\)/.test(css)
  && /\.line\s*\{[^}]*background:\s*var\(--session-accent\)/.test(css));
check('lesson grid keeps two 30rem tracks with even spacing',
  /grid-template-columns:\s*repeat\(2, minmax\(0, 30rem\)\)/.test(css)
  && /justify-content:\s*space-evenly/.test(css));
check('lesson grid collapses to one column on mobile',
  /@media \(max-width: 640px\)[\s\S]*?\.lessons\s*\{\s*grid-template-columns:\s*1fr/.test(css));
check('lesson list keeps its list semantics', /<ol id="lessons" class="lessons" role="list">/.test(read('ai-bme-intro/index.html')));
check('paper noise texture is an inline data URI (no CDN)',
  css.includes('feTurbulence') && !css.includes('fonts.googleapis'));
check('old classes are gone',
  !/\.session-card\b/.test(css) && !/\.session-num\b/.test(css) && !/\.session-title\b/.test(css));
check('cards grid keeps room for curled shadows (row gap >= 2.5rem)',
  /\.lessons\s*\{[\s\S]*?gap:\s*var\(--space-5\)/.test(css));
check('reduced motion support retained', css.includes('prefers-reduced-motion'));

// 5. Parity: the seven prototypes are identical except their per-course accent.
const normalize = (text) => text.replace(/--session-accent:\s*light-dark\([^)]*\);/g, '--session-accent: <per-course>;');
const baseCss = normalize(css);
const accents = new Set();
for (const repo of COURSES) {
  const repoCss = read(`${repo}/assets/course.css`);
  const repoJs = read(`${repo}/assets/course.js`);
  const m = repoCss.match(/--session-accent:\s*light-dark\(([^)]*)\)/);
  check(`${repo}: --session-accent defined`, Boolean(m));
  if (m) accents.add(m[1]);
  check(`${repo}: course.js identical to ai-bme-intro`, repoJs === js);
  check(`${repo}: course.css identical except --session-accent`, normalize(repoCss) === baseCss);
}
check('each course sets its own distinct accent value', accents.size === COURSES.length);
check('no course accent duplicates a center color',
  ![...accents].some((a) => a.includes('#0f766e') || a.includes('#1d4ed8')));

process.exit(failed ? 1 : 0);
