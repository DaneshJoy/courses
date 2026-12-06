const I18N = {
  fa: {
    docTitle: 'دوره‌های آموزشی — سعید محققی',
    title: 'دوره‌های آموزشی',
    home: 'خانه',
    searchLabel: 'جستجوی دوره',
    searchPlaceholder: 'جستجوی دوره…',
    tabsLabel: 'مراکز ارائه‌دهنده',
    all: 'همه دوره‌ها',
    emptyCenter: 'دوره‌ای در این مرکز نیست.',
    emptySearch: 'نتیجه‌ای برای جستجو پیدا نشد.',
    clear: 'پاک‌کردن جستجو',
    count: '{n} دوره',
    error: 'دادهٔ دوره‌ها بارگذاری نشد. اسکریپت workspace-tools/build-registry.py را اجرا کنید.',
    metaDesc: 'فهرست دوره‌های آموزشی به تفکیک مرکز ارائه‌دهنده.',
    footer: '© ۱۴۰۵ سعید محققی',
    themeLabel: 'تغییر پوسته',
    langLabel: 'تغییر زبان',
  },
  en: {
    docTitle: 'Courses — Saeed Mohagheghi',
    title: 'Courses',
    home: 'Home',
    searchLabel: 'Search courses',
    searchPlaceholder: 'Search courses…',
    tabsLabel: 'Offering centers',
    all: 'All courses',
    emptyCenter: 'There are no courses in this center.',
    emptySearch: 'No courses match your search.',
    clear: 'Clear search',
    count: '{n} courses',
    error: 'Course data failed to load. Run workspace-tools/build-registry.py.',
    metaDesc: 'All courses, grouped by the center that offers them.',
    footer: '© 2026 Saeed Mohagheghi',
    themeLabel: 'Toggle theme',
    langLabel: 'Switch language',
  },
};

const root = document.documentElement;
const $ = (sel) => document.querySelector(sel);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const state = { lang: 'fa', center: 'all', q: '' };
let registry = null;

const normalize = (value) => String(value || '')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[\u200c\u200d]/g, '')
  .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/\s+/g, ' ')
  .trim();

const num = (n, lang) => (lang === 'fa'
  ? String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])
  : String(n));

function t(key, vars) {
  let text = (I18N[state.lang] || I18N.fa)[key] ?? key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, value);
  }
  return text;
}

function centerOf(id) {
  return registry.centers.find((c) => c.id === id);
}

function validRegistry(data) {
  const isCenter = (c) => Boolean(c) && typeof c.id === 'string'
    && c.title && typeof c.title.fa === 'string';
  const isCourse = (c) => Boolean(c) && typeof c.id === 'string'
    && typeof c.url === 'string' && c.title && c.summary
    && Array.isArray(c.centers) && Array.isArray(c.locales);
  return Boolean(data) && Array.isArray(data.centers) && Array.isArray(data.courses)
    && data.centers.every(isCenter) && data.courses.every(isCourse);
}

function searchText(course) {
  const centers = course.centers.map(centerOf).filter(Boolean);
  return normalize([
    course.title.fa, course.title.en,
    course.summary.fa, course.summary.en,
    ...(course.tags || []),
    ...centers.flatMap((c) => [c.title.fa, c.title.en, c.shortTitle.fa, c.shortTitle.en]),
  ].filter(Boolean).join(' '));
}

function countFor(centerId) {
  const q = normalize(state.q);
  return registry.courses.filter((c) => {
    if (centerId !== 'all' && !c.centers.includes(centerId)) return false;
    return !q || c.searchText.includes(q);
  }).length;
}

function filtered() {
  const q = normalize(state.q);
  return registry.courses.filter((c) => {
    if (state.center !== 'all' && !c.centers.includes(state.center)) return false;
    return !q || c.searchText.includes(q);
  });
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.center === 'all') url.searchParams.delete('center');
  else url.searchParams.set('center', state.center);
  if (state.q) url.searchParams.set('q', state.q);
  else url.searchParams.delete('q');
  if (state.lang === 'fa') url.searchParams.delete('lang');
  else url.searchParams.set('lang', state.lang);
  history.replaceState(null, '', url);
}

function buildTabs() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';

  const items = [{ id: 'all', label: t('all') }];
  for (const center of registry.centers) {
    const total = registry.courses.filter((c) => c.centers.includes(center.id)).length;
    if (total === 0 && center.hideWhenEmpty) continue;
    items.push({
      id: center.id,
      label: (center.shortTitle || center.title)[state.lang] || center.title.fa,
    });
  }

  if (!items.some((item) => item.id === state.center)) state.center = 'all';

  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `tab-${item.id}`;
    btn.dataset.center = item.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-controls', 'grid');
    btn.setAttribute('aria-selected', String(item.id === state.center));
    btn.tabIndex = item.id === state.center ? 0 : -1;

    const label = document.createElement('span');
    label.className = 'tab-label';
    label.textContent = item.label;
    const count = document.createElement('span');
    count.className = 'tab-count';
    count.textContent = num(countFor(item.id), state.lang);

    btn.append(label, count);
    btn.addEventListener('click', () => selectCenter(item.id));
    btn.addEventListener('keydown', onTabKey);
    tabs.appendChild(btn);
  }

  updatePanelLabel();
}

function updatePanelLabel() {
  const active = document.querySelector('[role="tab"][aria-selected="true"]');
  if (active) $('#grid').setAttribute('aria-labelledby', active.id);
}

function selectCenter(id) {
  state.center = id;
  document.querySelectorAll('[role="tab"]').forEach((tab) => {
    const selected = tab.dataset.center === id;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  updatePanelLabel();
  render();
}

function onTabKey(event) {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const index = tabs.indexOf(event.currentTarget);
  const rtl = root.dir === 'rtl';
  let next = null;

  if (event.key === 'ArrowLeft') next = index + (rtl ? 1 : -1);
  else if (event.key === 'ArrowRight') next = index + (rtl ? -1 : 1);
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = tabs.length - 1;

  if (next === null) return;
  event.preventDefault();
  next = (next + tabs.length) % tabs.length;
  tabs[next].focus();
  selectCenter(tabs[next].dataset.center);
}

// Decorative marks, tinted with the card accent via currentColor; aria-hidden.
const CARD_MARK = '<svg class="icon" viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="14" cy="16" r="4"/><circle cx="38" cy="12" r="4"/><circle cx="26" cy="28" r="5"/><circle cx="12" cy="40" r="4"/><circle cx="40" cy="40" r="4"/><path d="M17.5 18l5 6M34.5 14l-6 11M22 31l-7 6M30 31.5l7 5.5"/></svg>';
const TAB_MARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.2 2.7 3 6 3s6-1.8 6-3v-4.5"/></svg>';

function courseCard(course) {
  const link = document.createElement('a');
  link.className = 'course';
  link.href = course.url;

  const primaryCenter = centerOf(course.centers[0]);
  if (primaryCenter && primaryCenter.color) {
    link.style.setProperty('--center', primaryCenter.color);
  }

  const card = document.createElement('div');
  card.className = 'card';

  const centerName = primaryCenter
    ? ((primaryCenter.shortTitle || primaryCenter.title)[state.lang] || primaryCenter.title.fa)
    : '';
  const tab = document.createElement('div');
  tab.className = 'tab';
  tab.insertAdjacentHTML('beforeend', TAB_MARK);
  const tabLabel = document.createElement('span');
  tabLabel.textContent = centerName;
  tab.appendChild(tabLabel);
  card.appendChild(tab);

  const head = document.createElement('div');
  head.className = 'head';
  const heading = document.createElement('h2');
  heading.className = 'title';
  heading.textContent = course.title[state.lang] || course.title.fa;
  head.appendChild(heading);
  // The institution mark is per-center data (centers.json → icon); the generic
  // network mark only fills in when a center has no icon yet.
  const mark = primaryCenter && typeof primaryCenter.icon === 'string' && primaryCenter.icon.trim()
    ? primaryCenter.icon
    : CARD_MARK;
  head.insertAdjacentHTML('beforeend', mark);
  card.appendChild(head);

  const line = document.createElement('hr');
  line.className = 'line';
  line.setAttribute('aria-hidden', 'true');
  card.appendChild(line);

  const summary = course.summary[state.lang] || course.summary.fa || '';
  if (summary) {
    const text = document.createElement('p');
    text.className = 'desc';
    text.textContent = summary;
    card.appendChild(text);
  }

  const tags = document.createElement('ul');
  tags.className = 'tags';
  for (const tag of (course.tags || []).slice(0, 3)) {
    const item = document.createElement('li');
    item.textContent = tag;
    if (/[\u0600-\u06FF]/.test(tag)) item.setAttribute('lang', 'fa');
    tags.appendChild(item);
  }
  card.appendChild(tags);

  link.appendChild(card);
  return link;
}

function render() {
  const list = filtered();
  const grid = $('#grid');
  grid.innerHTML = '';
  for (const course of list) grid.appendChild(courseCard(course));

  const empty = $('#empty');
  if (list.length === 0) {
    empty.hidden = false;
    $('#empty-text').textContent = state.q ? t('emptySearch') : t('emptyCenter');
    $('#clear').hidden = !state.q;
  } else {
    empty.hidden = true;
  }

  $('#status').textContent = t('count', { n: num(list.length, state.lang) });

  document.querySelectorAll('[role="tab"]').forEach((tab) => {
    const count = tab.querySelector('.tab-count');
    if (count) count.textContent = num(countFor(tab.dataset.center), state.lang);
  });

  syncUrl();
}

function applyLang(lang) {
  state.lang = lang;
  root.lang = lang;
  root.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.title = t('docTitle');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = t('metaDesc');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });

  const langBtn = $('.lang-toggle');
  if (langBtn) langBtn.textContent = lang === 'fa' ? 'EN' : 'فا';

  store.set('lang', lang);

  if (registry) {
    buildTabs();
    render();
  } else {
    syncUrl();
  }
}

function toggleTheme() {
  const isDark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = isDark ? 'light' : 'dark';
  root.dataset.theme = next;
  store.set('theme', next);
}

function showError() {
  $('#grid').innerHTML = '';
  $('#empty-text').textContent = t('error');
  $('#empty').hidden = false;
  $('#clear').hidden = true;
  $('#status').textContent = t('error');
}

async function boot() {
  const params = new URLSearchParams(location.search);
  const savedTheme = store.get('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;

  state.lang = params.get('lang') === 'en'
    ? 'en'
    : (params.get('lang') === 'fa' ? 'fa' : (store.get('lang') === 'en' ? 'en' : 'fa'));
  state.center = params.get('center') || 'all';
  state.q = params.get('q') || '';
  $('#q').value = state.q;

  applyLang(state.lang);

  $('.theme-toggle')?.addEventListener('click', toggleTheme);
  $('.lang-toggle')?.addEventListener('click', () => {
    applyLang(state.lang === 'fa' ? 'en' : 'fa');
  });
  $('#q').addEventListener('input', (event) => {
    state.q = event.target.value;
    render();
  });
  $('#clear').addEventListener('click', () => {
    state.q = '';
    $('#q').value = '';
    $('#q').focus();
    render();
  });

  try {
    const response = await fetch('./data/registry.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(String(response.status));
    registry = await response.json();
    if (!validRegistry(registry)) throw new Error('invalid registry');
  } catch (error) {
    registry = null;
    showError();
    return;
  }

  for (const course of registry.courses) course.searchText = searchText(course);
  buildTabs();
  render();
}

boot();
