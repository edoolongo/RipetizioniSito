import { readCatalog } from './catalogo.js';

const quizKey = new URLSearchParams(location.search).get('quiz');
const heading = document.querySelector('#external-title');
const description = document.querySelector('#external-description');
const notice = document.querySelector('#external-notice');
const privacy = document.querySelector('#external-privacy');
const proceed = document.querySelector('#external-continue');
const back = document.querySelector('#external-return');

if (quizKey === null) {
  heading.textContent = 'Apri WhatsApp';
  description.textContent = 'Proseguendo entrerai in WhatsApp. Il link apre la chat, dove potrai scrivere e inviare il messaggio.';
  proceed.href = 'https://wa.me/393333868540';
  notice.hidden = false;
} else {
  heading.textContent = 'Apri un quiz esterno';
  description.textContent = 'Verifica del collegamento…';
  privacy.textContent = 'Il servizio esterno potrebbe richiedere un account o trattare i dati inseriti secondo la propria informativa.';
  proceed.hidden = true;
  back.href = 'materiale.html';
  back.textContent = '← Torna al catalogo';
  document.querySelector('#external-email').hidden = true;
  notice.hidden = false;

  readCatalog().then(items => {
    const quiz = items.find(item => item.kind === 'quiz' && item.key === quizKey);
    if (!quiz) throw new Error('Quiz non trovato');
    heading.textContent = quiz.title;
    description.textContent = 'Il quiz è ospitato su ' + quiz.url.hostname + '.';
    proceed.href = quiz.url.href;
    proceed.textContent = 'Continua al quiz ↗';
    proceed.hidden = false;
  }).catch(() => {
    heading.textContent = 'Quiz non disponibile';
    description.textContent = 'Consulta il catalogo per trovare le risorse pubblicate.';
    privacy.hidden = true;
  });
}
