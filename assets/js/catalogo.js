export const levelLabels = new Map([
  ['medie', 'Scuole medie'],
  ['superiori', 'Scuole superiori'],
  ['universita', 'Università']
]);

export const kindLabels = {
  teoria: 'Teoria · PDF',
  esercizi: 'Esercizi · PDF',
  schede: 'Scheda · PDF',
  quiz: 'Quiz esterno'
};

const physicsTopics = new Set([
  'cinematica', 'dinamica', 'energia', 'energia lavoro', 'lavoro, energia e quantita di moto',
  'termodinamica', 'elettromagnetismo', 'onde-ottica', 'onde e ottica', 'onde', 'ottica',
  'statica', 'meccanica', 'fluidi', 'fisica moderna'
]);

const kindFolders = new Set(['teoria', 'esercizi']);
const collator = new Intl.Collator('it', { numeric: true, sensitivity: 'base' });

export function normalize(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

function readPath(value) {
  if (typeof value !== 'string') return null;
  const parts = value.split('/');
  const level = parts[1];
  if (parts[0] !== 'materiale-pubblico' || !levelLabels.has(level) ||
      parts.length < 4 || parts.some(part => !part || part.startsWith('.') || part.includes('\\'))) return null;

  const explicitArea = level === 'superiori' && ['Matematica', 'Fisica'].includes(parts[2]);
  const subjectIndex = explicitArea ? 3 : 2;
  if (parts.length <= subjectIndex + 1) return null;

  const subject = parts[subjectIndex];
  const area = explicitArea ? parts[2] : physicsTopics.has(normalize(subject)) ? 'Fisica' : 'Matematica';
  const kind = parts.length > subjectIndex + 2 ? normalize(parts[subjectIndex + 1]) : '';
  return { level, area: level === 'superiori' ? area : '', subject, kind, name: parts.at(-1), parts };
}

export function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function createElement(tag, value = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

export async function readCatalog() {
  const response = await fetch(new URL('../../catalogo.json', import.meta.url));
  if (!response.ok) throw new Error('Catalogo non disponibile');
  const data = await response.json();
  if (!Array.isArray(data.tree)) throw new Error('Catalogo non valido');

  const files = [];
  for (const file of data.tree) {
    if (file?.type !== 'blob') continue;
    const location = readPath(file.path);
    if (!location || !/\.pdf$/i.test(location.name)) continue;
    files.push({
      ...location,
      kind: kindFolders.has(location.kind) ? location.kind : 'schede',
      title: location.name.replace(/\.pdf$/i, ''),
      href: location.parts.map(encodeURIComponent).join('/')
    });
  }

  for (const quiz of Array.isArray(data.quizzes) ? data.quizzes : []) {
    const location = readPath(quiz?.path);
    const url = httpsUrl(quiz?.url);
    if (!location || !url || typeof quiz.title !== 'string' || !quiz.title.trim()) continue;
    files.push({
      ...location,
      kind: 'quiz',
      title: quiz.title,
      description: [quiz.description, quiz.questions ? quiz.questions + ' domande' : '', quiz.duration, quiz.feedback]
        .filter(value => typeof value === 'string' && value.trim()).join(' · '),
      href: 'esterno.html?' + new URLSearchParams({ quiz: quiz.path }),
      key: quiz.path,
      url
    });
  }
  return files.sort((a, b) => collator.compare(a.subject, b.subject) || collator.compare(a.title, b.title));
}
