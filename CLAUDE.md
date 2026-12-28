# Milepost — app di corsi di lingua

App mobile-first (oggi PWA statica, domani app iOS/Android dallo stesso codice) che riunisce i corsi di lingua.
Ogni corso è una coppia "lingua da imparare / lingua di chi studia" (es. `ja-it` = giapponese per italiani).

## Capisaldi non negoziabili
Leggi `PRINCIPI.md` prima di ogni modifica. In breve:
1. Ti porto all'esame, in modo concreto (simulazioni nel formato reale, punteggio onesto; mai "ufficiale").
2. Spiegato per chi studia (errori tipici della sua lingua madre, niente corsi generici tradotti).
3. Costa una frazione di una scuola.
4. Paghi una volta, resta tuo.
Design: bello e mai invadente (niente vite, cuori, lucchetti, ansia da streak). Identità visiva uniforme e con personalità in tutto ciò che porta il nome Milepost (app, presentazioni, video, social): stessi colori, caratteri e componenti dell'app (vedi «Identità visiva» in `PRINCIPI.md`). La cultura ha una scheda tutta sua: è un punto di forza, va sempre curata e messa in evidenza. Non promettere funzioni che non esistono ancora:
ciò che manca si mostra come "In arrivo".

## Struttura
- `shell/`: l'app. Vanilla JS, nessuna dipendenza.
  - `index.html` + `app.js`: ingresso (lingua → corso → 3 domande → piano), poi rimanda al corso attivo.
  - `course-app.js/.css`: l'interfaccia dentro ogni corso, con 5 schede (Oggi, Corso, Esame, Cultura, Strumenti)
    e la pagina lezione. Niente lucchetti né stelle: le lezioni sono consigliate, mai bloccate. Il build la inserisce
    nella stessa closure del motore del corso, così riusa tappe, quiz e audio.
  - `plan.js`: catalogo, progressi e piano onesto, condivisi da ingresso e corsi.
  - `courses.json`: metadati dei corsi (esami, ore tipiche, livelli di partenza). Le unità vengono da `courses/<id>/src/course.json`.
    `"hidden": true` nasconde dall'elenco un corso ancora in lavorazione (le sue pagine esistono, ma non si può scegliere).
  - `i18n.js`: testi dell'interfaccia (`it`, `es`, `zh`, `hi`, `tl`). L'interfaccia parla sempre la lingua di chi studia.
- `courses/<id>/`: sorgenti di ogni corso (contenuti, motore, `build.py`).
  - `courses/<id>/src/exam/*.json`: simulazioni d'esame nel formato reale (JLPT N5 e N4 per ja-it, HSK 1 e 2 per zh-it, CILS A2 e B1 per
    it-zh, it-es, it-hi e it-tl, Marlins (per gente di mare) più Cambridge A2 Key e B1 Preliminary per en-hi ed en-tl, DELF A2 e B1 per fr-it, Cambridge A2 Key e B1 Preliminary per en-it, DELE A2 e B1 per es-it,
    Goethe-Zertifikat A2 e B1 per de-it). Ogni file porta le sue regole in `scheme`: gruppi di punteggio con massimo e minimo, soglia, lingua del foglio,
    quante volte si ascolta ogni registrazione (anche per singola parte: `plays` nella parte, es. Goethe), etichette di parti e opzioni, immagini (`img`, `oi`, `pics`: icone dello
    sprite del corso), esercizi di scritto/orale non valutati (`practice`). Senza `scheme` valgono le regole del JLPT.
    Le opzioni non vengono mescolate dall'app: la risposta giusta va distribuita tra le posizioni già nel file.
    Nella revisione le trascrizioni non sono parole toccabili (come sul foglio d'esame).
    L'audio d'ascolto è in `docs/c/<id>/audio/exam/<esame>-<parte>-<n>.mp3` (voci Kokoro: F, M, narratore; ogni frase
    verificata con il riconoscimento vocale; en/es/de: `exaudio3.py` nello scratchpad, una voce per persona, anche i codici
    `MOD`/`KR`/`OZ` della discussione Goethe B1, con le etichette in `scheme.who`). Punteggio stimato: 120 × giuste/totale (lingua+lettura), 60 × (ascolto).
  - `courses/zh-it/`: cinese per italiani. Il cinese nei dati è scritto a parole con il pinyin tra parentesi quadre,
    una sillaba per carattere separata da trattini: `我[wǒ] 是[shì] 意大利人[Yì-dà-lì-rén] 。` (`src/js/zh.js` ne ricava rubino
    colorato per tono, pinyin e controllo delle risposte). Voce: quella cinese del dispositivo (sintesi vocale del browser,
    velocità 0,85, persona B dei dialoghi con tono più acuto; mai le voci «Eloquence»/giocattolo di iOS come Eddy o Flo: si preferiscono le voci Premium/Ottimizzate, altrimenti la voce cinese di sistema; l'utente può sceglierla in Impostazioni), come nel vecchio «Primo libro di cinese»: è una scelta
    dell'utente, non cambiarla. I file in `docs/c/zh-it/audio/` sono solo la riserva per i dispositivi senza voce cinese:
    una voce femminile (Kokoro v1.1-zh, zf_002; per gli esercizi sui toni 4 voci, vedi sotto), generata dal pinyin del corso con il cambio di tono 3-3 e
    verificata con il riconoscimento vocale (SenseVoice) e la curva d'intonazione.
  - `courses/fr-it/`: francese per italiani. Motore preso da it-zh (lingua in alfabeto latino): `data-it`, `.it`, `.it-l`
    indicano la lingua che si studia (qui il francese), `data-zh` la lingua di chi studia (qui l'italiano). Nei testi misti
    (domande, spiegazioni, cultura, pagine delle lezioni) il francese va tra parentesi graffe: «Si dice {je suis}.»; il build
    lo rende toccabile. Nelle opzioni degli esercizi classici un'opzione in francese è tutta tra graffe: `"{Je suis}"`.
    Coniugatore in `src/js/app.js` (présent, passé composé, imparfait, futur, conditionnel). Voce: Kokoro `ff_siwis`
    (l'unica voce francese di Kokoro); nella simulazione DELF la voce maschile è la stessa abbassata di tono.
    `window.FRSAYS()` elenca tutto ciò che il corso può pronunciare, per generare e controllare l'audio.
  - `courses/it-es/`: italiano per ispanofoni (interfaccia in spagnolo). Stesso motore di fr-it: `data-it` è l'italiano,
    `data-zh` lo spagnolo; nei testi misti l'italiano va tra graffe. Spiegazioni centrate sugli errori tipici di chi parla
    spagnolo (doppie, `essere`/`stare`, articoli con i possessivi, `gli`/`le`, falsi amici). Le frasi italiane riprendono
    quando possibile quelle di it-zh, così l'audio (Sara, Kokoro `if_sara`) si riusa: i file hanno lo stesso nome.
  - `courses/en-it/`, `courses/es-it/`, `courses/de-it/`: inglese, spagnolo e tedesco per italiani, stesso motore di fr-it
    (`data-it`/graffe = la lingua che si studia). Le regole della lingua stanno in `src/js/lang.js` (`LANG`, significati delle
    forme, coniugatore `VERBS`/`cjForms`, articoli e generi); `app.js` e `path.js` sono comuni. Spiegazioni centrate sugli errori
    di chi parla italiano (falsi amici, generi diversi, ordine delle parole). Inglese britannico, spagnolo di Spagna (con
    `vosotros`; America Latina segnalata), tedesco standard di Germania. Tedesco: il campo genere delle liste parole porta anche
    il plurale (`"m:Tische"`, `"n:-"` senza plurale, `"p"` solo plurale); il neutro ha la classe `nt` e il colore `--neut`;
    verbi separabili, ausiliare `sein`, Präteritum e Konjunktiv II nel coniugatore. Voci: Kokoro `bf_emma` (riserva `bf_lily`),
    `ef_dora`; Piper `de_DE-thorsten-high` (esame: anche `ramona`/`kerstin`). Audio generato e controllato con Whisper da
    `tts.py <corso>` nello scratchpad; l'elenco delle frasi viene da `window.FRSAYS()`. Le griglie di scritto/orale per
    lingua sono in `IGRID` (`shell/course-app.js`).
- Corsi per la gente di mare (`it-hi`, `it-tl`, `en-hi`, `en-tl`): italiano e inglese per chi parla hindi o filippino
  (tagalog), livello A1–A2 generale più la vita a bordo (navi da crociera e da carico: cabine, turni, sicurezza, porto,
  contratto, salute). Stessi motori di it-es (italiano) ed en-it (inglese), con interfaccia in hindi o filippino.
  I contenuti si scrivono una volta sola, trilingui, nello scratchpad di sviluppo (`newc/board_it/`, `newc/board_en/`:
  ogni testo per chi studia è `{hi, tl}`) e i generatori `newc/gen_*.py` scrivono i file dei due corsi. Spiegazioni centrate
  sugli errori di chi parla hindi (articoli, `v`/`w`, «Myself Ravi», `prepone`) o filippino (`he`/`she`, `p`/`f`, `b`/`v`,
  «CR»). Appendice «Frasi» con il frasario di bordo (per l'inglese anche le SMCP dell'IMO). Esame inglese: simulazione nel
  formato del Marlins Test for Seafarers (85 domande: ascolto 25, ore e numeri 5, suoni 9, grammatica 30, lessico 15,
  lettura 1; nessuna soglia ufficiale, la fissa la compagnia: qui 60% indicativo) più le prove Cambridge di en-it con le
  spiegazioni tradotte. Voci: Kokoro `if_sara`/`im_nicola` (italiano, file condivisi con it-zh e it-es), `bf_emma`,
  `bm_george`, `bf_lily` (inglese, file condivisi con en-it). I testi in hindi e filippino vanno riletti da un madrelingua.
- it-zh (italiano per cinesi), due funzioni solo sue:
  - `"tapAll": true` in `shell/courses.json`: ogni parola italiana che il dizionario del corso conosce diventa toccabile e si
    ascolta ovunque, anche nei testi scritti senza graffe (MutationObserver in `shell/course-app.js`, che usa `linkMixed` del
    motore); restano fuori link, pulsanti, etichette e `summary`. Dopo la risposta, toccare un'opzione o una tessera in
    italiano la pronuncia. Ha senso solo dove la lingua di chi studia ha un'altra scrittura. Una parola nuova da far ascoltare
    va in `src/js/dict2.js` (significato) e ha bisogno del suo file audio (voce `if_sara`).
  - Scrittura a mano solo su iPad (`src/js/write.js`): tappa facoltativa «手写单词» dopo le parole della lezione (`opt:true`,
    non conta per il completamento; `info`/`nextOf` in `shell/course-app.js` ignorano le tappe facoltative). Si vede il
    significato in cinese, si sente la parola e la si scrive con l'articolo: con la Apple Pencil iPadOS trasforma la
    scrittura in testo (Scribble) e l'app corregge (accento e articolo mancanti segnalati a parte); col dito si disegna su un
    blocco e ci si autovaluta. Al massimo 8 parole per volta, prima quelle scritte meno; risultati in `<storageKey>-write`.
    L'iPad si riconosce dallo user agent (anche iPadOS che si presenta come Mac con il touch); `?ipad=1` la attiva per prova.
  - Scene animate dei dialoghi («动画对话», `src/js/scene.js`): ogni dialogo delle lezioni l1–l22 recitato da due personaggi
    SVG nello stile dell'app (`PEOPLE`: aspetto, nome, voce; `SCN`: ambiente, personaggi A/B, ruolo di chi studia `me`,
    oggetti che compaiono dopo una battuta `act`; ambienti in `SCN_BG`/`SCN_FG`). I personaggi maschili parlano con
    file propri (Kokoro `im_nicola`, `audio/<hash>-m.mp3`), quelli femminili con l'audio del corso. Fumetto con italiano
    toccabile e cinese; modalità «你来演…»: alle battute del proprio personaggio si sceglie tra 3 frasi. Si apre come tappa
    facoltativa della lezione (`scene`, `opt:true`), dalla sezione «动画对话» in Strumenti (`sceneBlock`) o con `?scena=l8`.
  - Pronuncia in IPA (`src/js/ipa.js`, generato da `python3 tools/it_ipa.py <it-dictionary.json>`): sotto ogni parola delle
    schede, nella lista parole, nelle flashcard e nel fumetto («il caffè /il kafˈfɛ/»). Fonte: Wiktionary italiano (CC BY-SA)
    dal dataset Hugging Face `snizio/parsed-italian-wiktionary`; il dataset ha errori (trascrizioni tronche, accenti), quindi
    le voci sbagliate o mancanti stanno in `MANUAL` nel tool, controllate a mano dopo un confronto automatico con la lettura
    della grafia e con espeak-ng. Parola nuova nella lista: rigenerare `ipa.js` e verificare che abbia la trascrizione.
- Racconti (scheda Cultura): `courses/<id>/src/reads.js` (`READS`: titolo, lezione consigliata `after`, frasi [testo, traduzione],
  parole nuove `gloss`, domande con risposta `a`). Solo fiabe tradizionali o testi nostri (niente opere protette).
  `node tools/reads_check.js <id>` elenca le parole non ancora viste nel corso fino a `after` e senza nota: deve restare vuoto.
  Prima di pubblicarli per un cliente, ogni racconto va riletto da un madrelingua.
- Esercizi Milepost (`shell/exercises.js`, uguali in tutti i corsi): ricomponi la frase (`ord`, con tessere-trappola `x` e la variante
  «ascolta e ricomponi» `ear`), completa scegliendo (`gap`), trova l'errore tipico di chi parla la lingua di partenza (`err`),
  costruisci il carattere (`chr`, cinese e giapponese), rispondi nel dialogo (`rep`, la battuta porta sempre la traduzione `tr` nella lingua di chi studia), riconosci il tono (`tone`, cinese).
  Contenuti per lezione in `courses/<id>/src/drills.js`; `node tools/drills_check.js <id>` controlla forma, tessere e (cinese)
  i cambi di tono di 不 e 一. Nelle spiegazioni il giapponese va scritto a parole separate da spazi, come nel resto del corso.
- Gradualità: `node tools/progress_check.js <id> [--words] [--rules]` misura lezione per lezione parole nuove, lunghezza delle
  battute, parole usate prima di comparire nelle liste e regole con meno di 3 esempi. Ogni parola deve entrare nella lista della
  lezione in cui compare per la prima volta; ogni regola ha almeno 3 esempi. È euristico: le segnalazioni su lezioni di soli suoni,
  saluti o ripassi sono attese.
- Ripasso a intervalli (`shell/srs.js`, inserito dal build in testa alla closure di ogni corso): ogni parola ha una data di
  ritorno (1, 3, 7, 16, 37, 85, 180 giorni; se sbagliata torna domani). Lo usano flashcard, ripasso del giorno («Oggi» mostra
  quante parole sono in scadenza) e quiz delle parole; la scheda «La tua memoria» mostra parole in ripasso, consolidate e
  percentuale di ricordo misurata dopo 7+ giorni. Dati in `<storageKey>-srs`. Ogni lezione dalla seconda comincia con la
  tappa «Parole e frasi di prima» (10 parole delle lezioni precedenti: prima quelle in scadenza, poi 1, 2, 4 e 8 lezioni indietro; poi 4 frasi delle stesse lezioni: battute dei dialoghi da capire ascoltando ed esercizi di frase, `recPhrases` in `shell/srs.js`).
- Vocabolario d'esame: le liste parole coprono il JLPT N5 (ja-it, ~92% della lista N5 di open-anki-jlpt-decks), l'HSK 2.0
  livelli 1–2 (zh-it, 100%/99%), le parole più frequenti utili (fr-it, it-zh, it-es) e il lessico di base A1–A2 (en-it,
  es-it, de-it: per il tedesco ~93% di una lista di base di 750 parole sul modello delle liste Goethe A1–A2). Verifica: `cover.js`/`freq.js` nello
  scratchpad di sviluppo; nuove parole vanno nella lezione del loro tema, mai più di ~45 per lezione.
- Parole in contesto: `courses/<id>/src/wordex.js` (`EXW[parola come nella lista] = [frase, traduzione]`) dà una frase
  d'esempio a ogni parola che nessun dialogo o regola usa. La frase compare sotto la parola nella lista e, nei quiz di
  parole, una domanda su due diventa un «completa» su quella frase (`wordGap` in `shell/srs.js`): la parola deve comparire
  nella frase esattamente come nella lista (in cinese e giapponese come token, non all'inizio della frase). Le frasi
  italiane sono condivise da it-zh e it-es (stesso file audio).
- zh-it: pinyin «che sparisce» (impostazione `tbpya`, preferenza `pya2`, spenta di default: il pinyin si vede su tutte le parole; chi vuole la accende in Impostazioni): nelle tappe delle lezioni le parole studiate da 3+
  lezioni non mostrano il pinyin. Gli esercizi sui toni usano 4 voci registrate (`audio/<hash>-v1..v4.mp3`, `speakVar`).
- Esami con scritto/orale (fr-it, it-zh, it-es, en-it, es-it, de-it, it-hi, it-tl, en-hi, en-tl): sotto ogni prova c'è una griglia di autovalutazione con i criteri delle griglie
  ufficiali (`gridHTML` in `shell/course-app.js`, spunte in `<storageKey>-exgrid`).
- ja-it: i kana sono distribuiti su l1–l7 (`KSTEP` in `src/js/app.js`: hiragana l1–l4, katakana l5–l7). Con il rōmaji su «auto»
  compare sotto ogni parola solo finché contiene kana non ancora insegnati nella lezione (`autoRo`). Si parte dal cortese
  (spiegato in l2) e fino a l17 le regole hanno una nota «Tra amici» con la forma informale.
- Appunti su iPad (`shell/notes.js`, stili `.mpn-…` in `shell/course-app.css`, in tutti i corsi): pulsante giallo col quadernino,
  il quaderno si affianca a destra (stile Split View: corso e appunti usabili insieme, `html.mpn-on` sposta le parti fisse).
  Una pagina per lezione più una generale, che segue la lezione aperta. Strumenti: matita (grana), penna (sente la pressione
  della Apple Pencil), evidenziatore (trasparenza uniforme, sotto l'inchiostro, si raddrizza da solo), gomma vera (cancella i
  pixel), linea o freccia, testo; 8 colori (token, più `--mpn-orange`/`--mpn-purple`), spessore a cursore, annulla/ripeti.
  Il dito disegna finché non si usa la Pencil, poi scorre. Due canvas (evidenziatore sotto, inchiostro sopra); la gomma è un
  tratto che cancella entrambi, in ordine. Parole prese dal fumetto del corso. Dati in `<storageKey>-notes` (tratti in uno
  spazio largo 400, così la pagina si adatta; riletti all'apertura se non c'è nulla da salvare). `?ipad=1` lo attiva per prova.
- Account e salvataggio dei progressi: `shell/sync.js` (nessuna libreria: parla con Supabase via REST), configurazione in
  `shell/sync-config.js` (vuota = niente account in app), schema e regole in `supabase/schema.sql`, guida in `supabase/README.md`.
  Accesso con codice di 6 cifre via email. Si sincronizzano le chiavi `milepost-…` e quelle dei corsi (storageKey…), tranne
  ciò che vale solo sul dispositivo (`…-offline`, sessione). In caso di conflitto i progressi si uniscono, non si perdono.
  Una chiave nuova di localStorage va chiamata con uno di questi prefissi, altrimenti non viaggia tra i dispositivi.
- Apertura: `shell/splash.css` + `shell/splash.html` (animazione «Germoglio» del logo), inserite dal build nella shell e in ogni
  corso. Parte una volta per avvio (sessionStorage), poi le pagine mostrano il logo fermo finché non hanno disegnato
  (`mpSplashReady()`). Su iPhone/iPad l'avvio da Home mostra le immagini `docs/icons/launch/` (color carta, chiaro e scuro),
  generate dal build dai token `--paper`. Ogni pagina, shell e corsi, dichiara anche icona (`icons/apple-touch-icon.png`, 180 px,
  opaca), nome «Milepost» e manifest per la schermata Home (`home_screen_head` in `build.py`): si salva spesso da un corso.
- App Android (`android/`, vedi `android/README.md`): varianti `beta` (apre il sito, codice invito) e `francese` (app a parte
  con il solo corso fr-it dentro l'APK, senza rete: `tools/standalone.py` + `standalone/fonts`; `CATALOG.only` nella shell
  nasconde lingua, altri corsi e download offline).
- `docs/`: sito generato (GitHub Pages, cartella `/docs`). L'audio dei corsi vive direttamente in `docs/c/<id>/audio/`.
- Offline: `shell/sw.js` (il build ci scrive versione ed elenco dei corsi) salva all'installazione la shell e tutte le pagine dei
  corsi; l'audio si salva all'ascolto o tutto insieme da Impostazioni → Senza connessione (elenco in `docs/c/<id>/audio/index.json`).
  Il service worker si registra sia dalla shell sia dalle pagine dei corsi.

## Comandi
- `python3 build.py` — costruisce tutto in `docs/` (`python3 build.py ja-it` solo un corso, `python3 build.py none` solo la shell).
- Anteprima: `cd docs && python3 -m http.server 8765`.

## Regole
- Ogni nuova lingua (o coppia di lingue) arriva con la sua simulazione d'esame nel formato reale dell'esame più adatto
  (JLPT, HSK, CILS/CELI, DELE, DELF…), insieme al corso: non si pubblica un corso senza la sua prova d'esame.
- Ogni parola cliccabile deve avere un significato (tocco e passaggio del mouse). Verifica: apri un corso con `?audit=1`
  e chiama `MPAUDIT()` in console (deve restituire `miss: []`). Significati aggiunti: `courses/<id>/src/js/dict2.js`.
- La pagina lezione mostra sempre: introduzione, "alla fine saprai", tappe, regole leggibili sul posto, parole.
- Il piano è onesto: ore tipiche di studio per livello/esame (ripasso incluso), mai solo il tempo delle lezioni.
- Progressi: li possiede la pagina del corso (`<storageKey>-path` in localStorage); la shell li legge e scrive solo `skip` e `goal`.
- Storage sempre dietro try/catch. Animazioni rispettano `prefers-reduced-motion`. Target di tocco ≥ 44 px. Tema chiaro e scuro.
- Colori e misure dai token in `shell/app.css` (`:root`). Stile "Vivace": colori pieni, forme morbide, Bricolage Grotesque.
- Ogni modifica visiva: screenshot 390×844, chiaro e scuro, interfaccia italiana e cinese.
- Testi e documenti in italiano; codice, commenti e commit in inglese.
