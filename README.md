# Ripetizioni di Edoardo Longo

Sito statico per presentare le lezioni di matematica, fisica e programmazione a Verona e online e condividere materiale didattico pubblico.

## Struttura

| File | Funzione |
| --- | --- |
| `index.html` | Presentazione, materie e livelli, metodo, domande frequenti e contatti |
| `materiale.html` | Catalogo consultabile con ricerca e filtri |
| `privacy.html`, `cookie.html`, `condizioni.html` | Informative e modalità delle lezioni |
| `esterno.html` | Pagina di passaggio per WhatsApp e per i quiz presenti nel catalogo |
| `404.html` | Pagina di errore per il percorso GitHub Pages del progetto |
| `assets/css/style.css` | Stili condivisi, compreso il tema scuro secondo la preferenza del sistema |
| `materiale-pubblico/`, `catalogo.json`, `generate-catalog.js` | Materiali pubblici, indice e generatore |

## Anteprima e pubblicazione

Con Python 3, dalla cartella del repository esegui `python3 -m http.server 8000` e apri [l’anteprima locale](http://localhost:8000). Il catalogo richiede HTTP per leggere il file JSON e caricare i moduli JavaScript.

Il sito usa URL relativi per funzionare come sito progetto su GitHub Pages. Se cambia il dominio o il nome del repository, aggiorna gli URL canonici, Open Graph, la sitemap, il riferimento in `robots.txt` e i percorsi assoluti in `404.html`.

Quando aggiungi o rimuovi materiali, rigenera `catalogo.json` con Node.js 20 o successivo e includilo nello stesso commit:

```sh
node generate-catalog.js
```

Il workflow esistente può aggiornare il catalogo su GitHub. Se Pages pubblica da un branch, i commit inviati con `GITHUB_TOKEN` non avviano una nuova pubblicazione. [Documentazione di GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#troubleshooting-publishing-from-a-branch)

## Organizzazione dei materiali

- Per le superiori usa `materiale-pubblico/superiori/Matematica/<argomento>/` o `materiale-pubblico/superiori/Fisica/<argomento>/`.
- Per medie e università usa `materiale-pubblico/<livello>/<argomento>/`.
- I PDF dentro `teoria/` o `esercizi/` vengono classificati automaticamente. I PDF direttamente nella cartella dell’argomento compaiono tra le altre schede.
- L’elenco delle lezioni si aggiorna in `index.html`, indipendentemente dai PDF disponibili.

Per aggiungere un quiz, salva un file `quiz.txt` o `quiz-nome.txt` nella cartella dell’argomento. Titolo e link HTTPS sono obbligatori. Prima di pubblicarlo, verifica il servizio esterno, l’informativa e i dati che richiede.

```text
Titolo: Ripasso di dinamica
Descrizione: Verifica sui principi della dinamica.
Domande: 10
Tempo: 10 minuti
Feedback: Punteggio al termine
Link: https://esempio.it/quiz
```

I file nel repository pubblico, compresi quelli non indicizzati nel catalogo e quelli rimossi dalla versione corrente, possono essere accessibili nella cronologia Git. Carica solo materiale che puoi condividere pubblicamente. Per soluzioni riservate, consegne o dati di studenti usa uno spazio separato con accesso autenticato.

## Contatti e informazioni sul sito

Il pulsante email apre una bozza nel programma di posta del visitatore. WhatsApp si apre dalla pagina di passaggio. Per modificare i recapiti, aggiorna insieme la home, `privacy.html`, `condizioni.html`, `esterno.html` e `assets/js/esterno.js`.

Prima di pubblicare, conferma che l’informativa rispecchi la gestione reale di email, messaggi, tempi di conservazione ed eventuali piattaforme usate per le lezioni. Verifica gli obblighi informativi e fiscali applicabili alla tua attività. Se aggiungi strumenti di analisi, moduli, mappe o altri servizi integrati, rivaluta trattamento dei dati e consenso prima di attivarli.

Prima di aggiungere prenotazioni vincolanti, pagamenti o funzioni commerciali, consulta le [condizioni di GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits#usage-limits). Se il nuovo flusso conclude contratti a distanza con consumatori tramite un’interfaccia online, verifica anche la funzione di recesso richiesta dall’[articolo 54-bis del Codice del consumo](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2005-09-06;206~art54bis).

## Licenze

Il codice è distribuito con [licenza MIT](LICENSE). I font locali hanno una [licenza SIL Open Font License](assets/fonts/OFL.txt). Verifica la titolarità e le autorizzazioni per i materiali didattici prima di pubblicarli o riutilizzarli.
