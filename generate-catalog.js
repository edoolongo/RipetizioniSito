const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'materiale-pubblico');
const output = path.join(__dirname, 'catalogo.json');

function parseQuiz(filePath, relativePath) {
  const fields = Object.fromEntries(fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map(line => line.match(/^\s*(Titolo|Descrizione|Domande|Tempo|Feedback|Link)\s*:\s*(.+?)\s*$/i))
    .filter(Boolean)
    .map(([, key, value]) => [key.toLowerCase(), value]));

  const invalid = () => {
    throw new Error(relativePath + ' richiede un titolo e un link HTTPS valido.');
  };
  if (!fields.titolo || !URL.canParse(fields.link)) invalid();
  const url = new URL(fields.link);
  if (url.protocol !== 'https:' || url.username || url.password) invalid();

  return {
    path: relativePath,
    title: fields.titolo,
    description: fields.descrizione || '',
    questions: fields.domande || '',
    duration: fields.tempo || '',
    feedback: fields.feedback || '',
    url: url.href
  };
}

function collectResources(directory, catalog) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectResources(absolutePath, catalog);
      continue;
    }
    if (!entry.isFile()) continue;

    const relativePath = path.relative(__dirname, absolutePath).split(path.sep).join('/');
    if (/\.pdf$/i.test(entry.name)) catalog.tree.push({ type: 'blob', path: relativePath });
    if (/^quiz(?:[-_].*)?\.txt$/i.test(entry.name)) catalog.quizzes.push(parseQuiz(absolutePath, relativePath));
  }
}

const catalog = { tree: [], quizzes: [] };
const comparePath = (a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
collectResources(root, catalog);
catalog.tree.sort(comparePath);
catalog.quizzes.sort(comparePath);
fs.writeFileSync(output, JSON.stringify(catalog, null, 2) + '\n');
console.log('Catalogo generato: ' + catalog.tree.length + ' PDF, ' + catalog.quizzes.length + ' quiz.');
