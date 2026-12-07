import { createElement, kindLabels, levelLabels, normalize, readCatalog } from './catalogo.js';

const upperSchoolCourses = new Map([
  ['algebra', ['Algebra']],
  ['geometria', ['Geometria Analitica', 'Geometria']],
  ['geometria-analitica', ['Geometria Analitica', 'Geometria']],
  ['geometria-euclidea', ['Geometria Euclidea', 'Geometria']],
  ['goniometria', ['Goniometria']],
  ['trigonometria', ['Trigonometria']],
  ['analisi', ['Analisi']],
  ['funzioni', ['Analisi']],
  ['analisi-superiori', ['Analisi']],
  ['probabilita-superiori', ["Probabilita' Statistica", "Probabilita' e statistica"]],
  ['probabilita-statistica', ["Probabilita' Statistica", "Probabilita' e statistica"]],
  ['cinematica', ['Cinematica', 'Meccanica']],
  ['dinamica', ['Dinamica']],
  ['energia', ['Energia Lavoro', 'Lavoro, energia e quantità di moto', 'Energia']],
  ['termodinamica', ['Termodinamica']],
  ['elettromagnetismo', ['Elettromagnetismo']],
  ['onde-ottica', ['Onde e Ottica', 'Onde-Ottica', 'Onde', 'Ottica']]
]);

const otherCourses = new Map([
  ['matematica-medie', ['medie', 'Matematica']],
  ['fisica-medie', ['medie', 'Fisica']],
  ...[
    ['analisi-1', 'Analisi 1'], ['analisi-2', 'Analisi 2'], ['analisi-3', 'Analisi 3'],
    ['geometria-differenziale', 'Geometria differenziale'], ['topologia', 'Topologia'],
    ['probabilita', 'Probabilità'], ['calcolo-numerico', 'Calcolo numerico'],
    ['fisica-1', 'Fisica 1'], ['fisica-2', 'Fisica 2'], ['java', 'Java'],
    ['python', 'Python'], ['fortran', 'Fortran'], ['matlab', 'MATLAB']
  ].map(([id, title]) => [id, ['universita', title]])
]);

const displayNames = new Map([
  ['Geometria Analitica', 'Geometria analitica'],
  ['Geometria Euclidea', 'Geometria euclidea'],
  ['Energia Lavoro', 'Lavoro ed energia'],
  ['Onde e Ottica', 'Onde e ottica'],
  ['Fisica Moderna', 'Fisica moderna']
]);
const topicTitle = subject => displayNames.get(subject) || subject.charAt(0).toUpperCase() + subject.slice(1);
const sameName = (first, second) => normalize(first) === normalize(second);

const params = new URLSearchParams(location.search);
const course = params.get('corso');
const requestedLevel = params.get('livello');
const requestedArea = params.get('area');
const requestedSubject = params.get('materia');
const otherCourse = otherCourses.get(course);
const upperSchoolTopics = upperSchoolCourses.get(course);
const courseLevel = requestedLevel || (upperSchoolTopics ? 'superiori' : otherCourse?.[0]);
const courseTopics = requestedSubject ? [requestedSubject] : upperSchoolTopics || (otherCourse ? [otherCourse[1], course] : []);
const hasCourse = courseTopics.length > 0 || params.has('corso') || params.has('materia');

const controls = document.querySelector('#catalog-controls');
const search = document.querySelector('#catalog-search');
const level = document.querySelector('#catalog-level');
const area = document.querySelector('#catalog-area');
const kind = document.querySelector('#catalog-kind');
const results = document.querySelector('#catalog-results');
const status = document.querySelector('#catalog-status');

function showNotice(message, link) {
  const box = createElement('div', message, 'notice');
  if (link) {
    const paragraph = createElement('p');
    const anchor = createElement('a', link.label);
    anchor.href = link.href;
    paragraph.append(anchor);
    box.append(paragraph);
  }
  results.replaceChildren(box);
}

function fillOptions(select, options, selection) {
  for (const [value, label] of options) {
    select.add(new Option(label, value));
  }
  if ([...select.options].some(option => option.value === selection)) select.value = selection;
}

function renderFiles(items) {
  const list = createElement('ul', '', 'catalog-files');
  for (const item of items) {
    const row = createElement('li');
    const anchor = createElement('a', item.title);
    anchor.href = item.href;
    row.append(anchor, createElement('span', kindLabels[item.kind], 'file-kind'));
    if (item.description) row.append(createElement('p', item.description, 'resource-detail'));
    list.append(row);
  }
  return list;
}

function renderGroup(group, open) {
  const details = createElement('details', '', 'catalog-group');
  const summary = createElement('summary');
  const count = group.items.length;
  summary.append(
    createElement('span', topicTitle(group.subject)),
    createElement('span', count === 1 ? '1 risorsa' : count + ' risorse', 'catalog-toggle')
  );
  details.open = open;
  details.append(summary, renderFiles(group.items));
  return details;
}

function renderAreas(groups, open) {
  const sections = new Map();
  for (const group of groups.values()) {
    const key = [group.level, group.area].join('/');
    if (!sections.has(key)) {
      const section = createElement('section', '', 'catalog-area');
      const levelName = levelLabels.get(group.level);
      if (group.area) section.append(createElement('p', levelName, 'eyebrow'));
      section.append(createElement('h2', group.area || levelName));
      sections.set(key, section);
    }
    sections.get(key).append(renderGroup(group, open));
  }
  return [...sections.values()];
}

function showResults(items) {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const groups = new Map();
  let count = 0;

  for (const item of items) {
    if ((level.value && level.value !== item.level) || (area.value && area.value !== item.area) ||
        (kind.value && kind.value !== item.kind)) continue;
    const text = normalize([item.title, item.subject, topicTitle(item.subject), item.area, item.description].filter(Boolean).join(' '));
    if (!terms.every(term => text.includes(term))) continue;

    const key = [item.level, item.area, item.subject].join('/');
    if (!groups.has(key)) groups.set(key, { ...item, items: [] });
    groups.get(key).items.push(item);
    count += 1;
  }

  status.textContent = count === 1 ? '1 risorsa' : count + ' risorse';
  if (!count) {
    showNotice('Non ci sono risultati per questa ricerca. Prova con un altro termine o cambia i filtri.');
    return;
  }
  const content = hasCourse
    ? [renderFiles([...groups.values()].flatMap(group => group.items))]
    : renderAreas(groups, terms.length > 0 || Boolean(kind.value) || groups.size === 1);
  results.replaceChildren(...content);
}

function showCourse(items) {
  const candidates = items.filter(item => (!courseLevel || item.level === courseLevel) &&
    (!requestedArea || sameName(item.area, requestedArea)));
  const match = courseTopics.find(topic => candidates.some(item => sameName(item.subject, topic)));
  const title = match || courseTopics[0];
  const context = [levelLabels.get(courseLevel), requestedArea].filter(Boolean).join(' · ');
  document.querySelector('#catalog-title').textContent = title ? topicTitle(title) : 'Argomento non trovato';
  document.querySelector('#catalog-context').textContent = context || 'Materiale didattico';
  document.querySelector('#catalog-intro').textContent = 'Dispense ed esercizi relativi all’argomento.';
  document.querySelector('#catalog-back').hidden = false;
  document.title = (title ? topicTitle(title) : 'Argomento non trovato') + ' | Materiale didattico';

  if (!match) {
    status.textContent = '';
    showNotice('Per questo argomento al momento non ci sono risorse pubblicate.', {
      href: 'materiale.html',
      label: 'Esplora il catalogo completo'
    });
    return;
  }

  document.querySelector('#level-filter').hidden = true;
  document.querySelector('#subject-filter').hidden = true;
  controls.classList.add('is-course');
  activateFilters(candidates.filter(item => sameName(item.subject, match)));
}

function activateFilters(items) {
  const levels = [...levelLabels].filter(([value]) => items.some(item => item.level === value));
  const areas = [...new Set(items.map(item => item.area).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'it'));
  fillOptions(level, levels, requestedLevel);
  fillOptions(area, areas.map(value => [value, value]), requestedArea);
  for (const option of [...kind.options].slice(1)) {
    option.hidden = !items.some(item => item.kind === option.value);
  }
  controls.hidden = false;
  controls.addEventListener('input', () => showResults(items));
  showResults(items);
}

status.textContent = 'Caricamento del catalogo…';
readCatalog().then(items => {
  if (hasCourse) showCourse(items);
  else activateFilters(items);
}).catch(() => {
  status.textContent = '';
  showNotice('Il catalogo non è disponibile in questo momento.', {
    href: location.href,
    label: 'Ricarica la pagina'
  });
});
