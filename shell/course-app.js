/* Milepost course app: runs inside a course page and replaces the old map with
   five tabs (Today, Course, Exam, Culture, Tools). Nothing is locked: lessons are
   suggested, never gated. It reuses the course engine (steps, quizzes, audio). */
(function(){
"use strict";
if(!window.MPPlan||!window.CATALOG||typeof UNITS==="undefined"||typeof KEY==="undefined")return;
var M=MPPlan,C=null;
CATALOG.courses.forEach(function(c){if(c.storageKey===KEY)C=c});
if(!C)return;
var ZH=C.speak==="zh",UI=C.speak; /* UI: the learner's language (it, zh, es, hi, tl) */
/* lang attribute of the language being learned */
var LL={ja:"ja",zh:"zh-CN",it:"it"}[C.learn]||C.learn;
var S={
it:{locale:"it-IT",tabs:["Oggi","Corso","Esame","Cultura","Strumenti"],hi:["Buongiorno","Buon pomeriggio","Buonasera"],
  steps:{rec:"Parole e frasi di prima",dlg:"Dialogo",voc:"Parole",rule:"Grammatica",rev:"Ripasso",snd:"Suoni e scrittura",cult:"Cultura",test:"Verifica",write:"Scrivere a mano",scene:"Scena animata"},
  stepSub:{scene:"Facoltativa · il dialogo animato, poi lo reciti tu",write:"Facoltativa · scrivi a mano le parole nuove",rec:function(n,m){return n+" parole"+(m?" e "+m+" frasi":"")+" delle lezioni precedenti"},dlg:"Ascolta, leggi, recita",voc:function(n){return n+" parole nuove"},snd:"Ascolta e ripeti",cult:function(n){return n===1?"1 scheda":n+" schede"},test:function(n){return n+" domande · aggiorna la padronanza"}},
  lesson:function(n){return "Lezione "+n},review:"Ripasso",min:"min",left:function(m){return "circa "+m+" min rimasti"},
  forToday:"Per oggi",forTodaySub:function(m){return "Il tuo tempo: "+m+" min"},resume:"Riprendi",go:"Vai",
  next:"Prossimo passo",reviewT:"Ripasso parole",reviewS:function(n,m){return n+(n===1?" parola":" parole")+" da ripassare oggi · circa "+m+" min"},reviewNone:"Niente da ripassare oggi: ogni parola torna quando stai per dimenticarla.",
  memT:"La tua memoria",memLearned:"parole in ripasso",memSolid:"consolidate (tornano tra 3+ settimane)",memRet:function(p,n){return "Ricordi il "+p+"% delle parole riviste dopo una settimana o più ("+n+" verifiche negli ultimi 60 giorni)."},memNoRet:"La percentuale di ricordo compare dopo 10 ripassi fatti ad almeno una settimana di distanza.",
  dayCult:"Curiosità del giorno",read:"Leggi",week:"Settimana",days:"giorni",canDo:"Ora sai fare",canDoEmpty:"Qui compariranno le cose che sai fare, man mano che verifichi le lezioni.",
  noPlan:"Crea il tuo piano",noPlanS:"Tre domande e sai quando arrivi al traguardo.",
  course:"Il corso",here:"Sei qui",todo:"Da fare",inProg:function(a,b){return a+" di "+b},verified:"Verificata",
  knowT:"Alla fine saprai",introT:"In questa lezione",stepsT:"Studia passo passo",stepsS:"Ogni tappa dura pochi minuti. L'ordine consigliato è questo, ma puoi aprirle come vuoi.",rulesT:"Le regole",rulesS:"Tocca una regola per leggerla qui. «Esercitati» apre la spiegazione con gli esercizi.",practiceBtn:"Esercitati",introR:"Introduzione",wordsT:"Le parole",wordsS:"Tocca ▶ per ascoltare, tocca la parola per lettura e significato.",showAll:function(n){return "Mostra tutte ("+n+")"},ahead:function(n){return "Stai andando avanti rispetto al percorso consigliato (sei alla lezione "+n+"). Puoi farlo: se qualcosa non torna, ripassa da lì."},
  backTo:"Torna alla lezione consigliata",readAll:"Leggi la lezione intera",cont:function(s){return "Continua: "+s},redo:"Rifai la verifica",start:"Comincia",
  exam:"Esame",examNone:"Non hai scelto un esame.",examNoneS:"Se ti prepari a un esame, il piano arriva fino al giorno della prova.",chooseExam:"Scegli un esame",
  examIn:function(n){return n===1?"giorno":"giorni"},ready:function(d){return "Al ritmo attuale sei pronto verso "+d+"."},margin:function(w){return w<=1?"Arrivi giusto in tempo.":w+" settimane di margine."},late:function(w){return "Al ritmo attuale arrivi "+w+" settimane dopo l'esame: aumenta un po' il tempo o scegli una sessione successiva."},
  noDate:"Data dell'esame non ancora scelta.",sections:"Per sezione",sectionsSoon:"La preparazione per sezione (vocabolario, grammatica, lettura, ascolto) arriva con le simulazioni d'esame.",
  sim:"Simulazione completa",simS:"Formato reale, a tempo",soon:"In arrivo",mastery:"Padronanza delle lezioni verificate",planT:"Il tuo piano",
  onTrack:"In linea col piano",ahead2:function(n){return "Avanti di "+n+(n===1?" giorno":" giorni")},behind:function(n){return "Indietro di "+n+(n===1?" giorno":" giorni")},practice:"Allenamento d'esame",
  cult:"Cultura",cultLead:"Italia e "+({zh:"Cina",fr:"Francia",en:"mondo anglofono",es:"mondo ispanico",de:"paesi di lingua tedesca"}[C.learn]||"Giappone")+" a confronto: abitudini, cibo, lavoro, feste. Ogni scheda ha parole da ascoltare e una domanda.",
  all:"Tutte",readCount:function(a,b){return a+" di "+b+" lette"},stories:"Racconti",storiesLead:"Letture brevi con audio: le parole nuove hanno il loro significato e la traduzione la apri solo quando ti serve.",afterL:function(n){return "dopo la lezione "+n},afterR:"dopo il ripasso",mins:function(m){return m+" min"},soonStories:"Altri racconti",soonT:"In arrivo",playAll:"Ascolta tutto",stopAll:"Stop",trAll:"Traduzione",trOne:"Traduci",newWords:function(n){return "Parole nuove · "+n},storyQ:"Hai capito?",storyDone:"Letto",storyDoneT:"Racconto letto",nextStory:"Prossimo racconto",backCult:"Torna a Cultura",storyListen:"Ascolta la frase",readMark:"Letta",fromLesson:function(n){return "Lezione "+n},
  tools:"Strumenti",toolList:C.learn==="zh"?{flash:["Flashcard","Ripasso a intervalli"],verbi:["I tempi del verbo","Senza coniugazioni: 了, 过, 着…"],frasi:["Frasario","Frasi pronte"],vocab:["Vocabolario","Tutte le parole del corso"],tratti:["Scrivere 1","I tratti e il loro ordine"],caratteri:["Scrivere 2","Com'è fatto un carattere"]}
    :/^(fr|en|es|de)$/.test(C.learn)?{flash:["Flashcard","Ripasso a intervalli"],verbi:[C.learn==="en"?"I verbi":"Coniugatore",C.learn==="en"?"Tempi e verbi irregolari":"Tutti i tempi dei verbi"],frasi:["Frasario","Frasi pronte"],vocab:["Vocabolario","Tutte le parole del corso"]}
    :{flash:["Flashcard","Ripasso a intervalli"],verbi:["Coniugatore","Tutte le forme dei verbi"],kana:["Kana","Hiragana e katakana con audio"],frasi:["Frasario","Frasi pronte"],vocab:["Vocabolario","Tutte le parole del corso"]},
  dailyRev:["Ripasso del giorno","Le parole che stai per dimenticare"],
  settings:"Impostazioni",readingT:"Lettura e voce",
  offT:"Senza connessione",offPages:"Le lezioni sono già salvate su questo dispositivo.",offBtn:function(mb){return "Scarica l'audio del corso ("+mb+" MB)"},offBusy:function(a,b){return "Scaricamento… "+a+" di "+b}
  ,offDone:"Fatto: lezioni e audio funzionano anche senza connessione.",offErr:"Download interrotto: riprova con una connessione stabile.",offVoice:"La voce è quella del tuo dispositivo: funziona anche senza connessione.",voiceT:"Voce cinese",voiceAuto:"Automatica",voiceTip:"Su iPhone la voce più naturale è una voce cinese «Premium» o «Ottimizzata»: si scarica gratis da Impostazioni › Accessibilità › Contenuto letto › Voci › Cinese (Cina continentale). Poi sceglila qui.",theme:"Tema",themes:["Auto","Chiaro","Scuro"],redoPlan:"Rifai il piano",changeCourse:"Cambia corso o lingua",reset:"Cancella tutto e ricomincia",resetQ:"Cancellare piano e progressi salvati in questo dispositivo?",close:"Chiudi",back:"Indietro"},
es:{locale:"es-ES",tabs:["Hoy","Curso","Examen","Cultura","Herramientas"],hi:["Buenos días","Buenas tardes","Buenas noches"],
  steps:{rec:"Palabras y frases de antes",dlg:"Diálogo",voc:"Palabras",rule:"Gramática",rev:"Repaso",snd:"Pronunciación",cult:"Cultura",test:"Prueba",write:"Escribir a mano",scene:"Escena animada"},
  stepSub:{scene:"Opcional · el diálogo animado, luego lo actúas tú",write:"Opcional · escribe a mano las palabras nuevas",rec:function(n,m){return n+" palabras"+(m?" y "+m+" frases":"")+" de lecciones anteriores"},dlg:"Escucha, lee, actúa",voc:function(n){return n+" palabras nuevas"},snd:"Escucha y repite",cult:function(n){return n===1?"1 ficha":n+" fichas"},test:function(n){return n+" preguntas · actualiza tu dominio"}},
  lesson:function(n){return "Lección "+n},review:"Repaso",min:"min",left:function(m){return "quedan unos "+m+" min"},
  forToday:"Para hoy",forTodaySub:function(m){return "Tu tiempo: "+m+" min"},resume:"Continuar",go:"Ir",
  next:"Siguiente paso",reviewT:"Repaso de palabras",reviewS:function(n,m){return n+(n===1?" palabra":" palabras")+" para repasar hoy · unos "+m+" min"},reviewNone:"Nada que repasar hoy: cada palabra vuelve cuando estás a punto de olvidarla.",
  memT:"Tu memoria",memLearned:"palabras en repaso",memSolid:"consolidadas (vuelven en 3+ semanas)",memRet:function(p,n){return "Recuerdas el "+p+"% de las palabras repasadas tras una semana o más ("+n+" comprobaciones en los últimos 60 días)."},memNoRet:"El porcentaje de recuerdo aparece tras 10 repasos hechos con al menos una semana de distancia.",
  dayCult:"Curiosidad del día",read:"Leer",week:"Semana",days:"días",canDo:"Ya sabes",canDoEmpty:"Aquí aparecerá lo que ya sabes hacer, a medida que superes las pruebas de las lecciones.",
  noPlan:"Crea tu plan",noPlanS:"Tres preguntas y sabrás cuándo llegas a la meta.",
  course:"El curso",here:"Estás aquí",todo:"Pendiente",inProg:function(a,b){return a+" de "+b},verified:"Superada",
  knowT:"Al final sabrás",introT:"En esta lección",stepsT:"Paso a paso",stepsS:"Cada etapa dura pocos minutos. Este es el orden recomendado, pero puedes abrirlas como quieras.",rulesT:"Las reglas",rulesS:"Toca una regla para leerla aquí. «Practica» abre la explicación con los ejercicios.",practiceBtn:"Practica",introR:"Introducción",wordsT:"Las palabras",wordsS:"Toca ▶ para escuchar, toca la palabra para ver su significado.",showAll:function(n){return "Ver todas ("+n+")"},ahead:function(n){return "Vas más adelante que el recorrido recomendado (estás en la lección "+n+"). Puedes hacerlo: si algo no cuadra, repasa desde ahí."},
  backTo:"Volver a la lección recomendada",readAll:"Leer la lección completa",cont:function(s){return "Continuar: "+s},redo:"Repetir la prueba",start:"Empezar",
  exam:"Examen",examNone:"No has elegido un examen.",examNoneS:"Si te preparas para un examen, el plan llega hasta el día de la prueba.",chooseExam:"Elegir un examen",
  examIn:function(n){return n===1?"día":"días"},ready:function(d){return "Al ritmo actual estarás listo hacia "+d+"."},margin:function(w){return w<=1?"Llegas justo a tiempo.":w+" semanas de margen."},late:function(w){return "Al ritmo actual llegas "+w+" semanas después del examen: dedica un poco más de tiempo o elige una convocatoria posterior."},
  noDate:"Fecha del examen todavía no elegida.",sections:"Por sección",sectionsSoon:"La preparación por sección (vocabulario, gramática, lectura, escucha) llega con los simulacros de examen.",
  sim:"Simulacro completo",simS:"Formato real, con tiempo",soon:"Próximamente",mastery:"Dominio de las lecciones superadas",planT:"Tu plan",
  onTrack:"Al día con el plan",ahead2:function(n){return "Adelantado "+n+(n===1?" día":" días")},behind:function(n){return "Atrasado "+n+(n===1?" día":" días")},practice:"Entrenamiento de examen",
  cult:"Cultura",cultLead:"Italia y el mundo hispano frente a frente: costumbres, comida, trabajo, fiestas. Cada ficha tiene palabras para escuchar y una pregunta.",
  all:"Todas",readCount:function(a,b){return a+" de "+b+" leídas"},stories:"Relatos",storiesLead:"Lecturas breves con audio: las palabras nuevas tienen su significado y la traducción la abres solo cuando la necesitas.",afterL:function(n){return "después de la lección "+n},afterR:"después del repaso",mins:function(m){return m+" min"},soonStories:"Más relatos",soonT:"Próximamente",playAll:"Escuchar todo",stopAll:"Parar",trAll:"Traducción",trOne:"Traducir",newWords:function(n){return "Palabras nuevas · "+n},storyQ:"¿Lo has entendido?",storyDone:"Leído",storyDoneT:"Relato leído",nextStory:"Siguiente relato",backCult:"Volver a Cultura",storyListen:"Escuchar la frase",readMark:"Leída",fromLesson:function(n){return "Lección "+n},
  tools:"Herramientas",toolList:{flash:["Tarjetas","Repaso espaciado"],verbi:["Conjugador","Todos los tiempos verbales"],frasi:["Frases útiles","Frases hechas"],vocab:["Vocabulario","Todas las palabras del curso"]},
  dailyRev:["Repaso del día","Las palabras que estás a punto de olvidar"],
  settings:"Ajustes",readingT:"Lectura y voz",
  offT:"Sin conexión",offPages:"Las lecciones ya están guardadas en este dispositivo.",offBtn:function(mb){return "Descargar el audio del curso ("+mb+" MB)"},offBusy:function(a,b){return "Descargando… "+a+" de "+b}
  ,offDone:"Listo: lecciones y audio funcionan también sin conexión.",offErr:"Descarga interrumpida: vuelve a intentarlo con una conexión estable.",offVoice:"La voz es la de tu dispositivo: funciona también sin conexión.",voiceT:"Voz",voiceAuto:"Automática",voiceTip:"",theme:"Tema",themes:["Auto","Claro","Oscuro"],redoPlan:"Rehacer el plan",changeCourse:"Cambiar de curso o de idioma",reset:"Borrar todo y empezar de nuevo",resetQ:"¿Borrar el plan y el progreso guardados en este dispositivo?",close:"Cerrar",back:"Atrás"},
hi:{locale:"hi-IN",tabs:["आज","कोर्स","परीक्षा","संस्कृति","साधन"],hi:["सुप्रभात","नमस्ते","शुभ संध्या"],
  steps:{rec:"पिछले शब्द और वाक्य",dlg:"संवाद",voc:"शब्द",rule:"व्याकरण",rev:"दोहराव",snd:"उच्चारण",cult:"संस्कृति",test:"जाँच",write:"हाथ से लिखना",scene:"एनिमेटेड दृश्य"},
  stepSub:{scene:"वैकल्पिक · एनिमेटेड संवाद, फिर आप अभिनय करें",write:"वैकल्पिक · नए शब्द हाथ से लिखें",rec:function(n,m){return "पिछले पाठों के "+n+" शब्द"+(m?" और "+m+" वाक्य":"")},dlg:"सुनें, पढ़ें, बोलें",voc:function(n){return n+" नए शब्द"},snd:"सुनें और दोहराएँ",cult:function(n){return n===1?"1 कार्ड":n+" कार्ड"},test:function(n){return n+" सवाल · आपकी पकड़ अपडेट होती है"}},
  lesson:function(n){return "पाठ "+n},review:"दोहराव",min:"मिनट",left:function(m){return "लगभग "+m+" मिनट बाक़ी"},
  forToday:"आज के लिए",forTodaySub:function(m){return "आपका समय: "+m+" मिनट"},resume:"जारी रखें",go:"चलें",
  next:"अगला चरण",reviewT:"शब्दों का दोहराव",reviewS:function(n,m){return "आज दोहराने के लिए "+n+" शब्द · लगभग "+m+" मिनट"},reviewNone:"आज दोहराने को कुछ नहीं: हर शब्द तभी लौटता है जब आप उसे भूलने वाले होते हैं।",
  memT:"आपकी याददाश्त",memLearned:"दोहराव में शब्द",memSolid:"पक्के (3+ हफ़्ते बाद लौटते हैं)",memRet:function(p,n){return "एक हफ़्ते या उससे ज़्यादा बाद दोहराए गए शब्दों में से आपको "+p+"% याद रहते हैं (पिछले 60 दिनों में "+n+" जाँचें)।"},memNoRet:"याद रखने का प्रतिशत कम से कम एक हफ़्ते के अंतर पर किए गए 10 दोहरावों के बाद दिखता है।",
  dayCult:"आज की जानकारी",read:"पढ़ें",week:"हफ़्ता",days:"दिन",canDo:"अब आप कर सकते हैं",canDoEmpty:"जैसे-जैसे आप पाठों की जाँच पास करेंगे, यहाँ दिखेगा कि आप क्या-क्या कर सकते हैं।",
  noPlan:"अपनी योजना बनाएँ",noPlanS:"तीन सवाल, और आप जान जाएँगे कि मंज़िल तक कब पहुँचेंगे।",
  course:"कोर्स",here:"आप यहाँ हैं",todo:"बाक़ी",inProg:function(a,b){return b+" में से "+a},verified:"पास",
  knowT:"पाठ के अंत तक",introT:"इस पाठ में",stepsT:"क़दम-दर-क़दम",stepsS:"हर चरण कुछ ही मिनट का है। सुझाया गया क्रम यही है, पर आप उन्हें जैसे चाहें खोल सकते हैं।",rulesT:"नियम",rulesS:"किसी नियम को यहीं पढ़ने के लिए उसे छुएँ। «अभ्यास» अभ्यासों के साथ पूरी व्याख्या खोलता है।",practiceBtn:"अभ्यास",introR:"परिचय",wordsT:"शब्द",wordsS:"सुनने के लिए ▶ छुएँ, अर्थ देखने के लिए शब्द को छुएँ।",showAll:function(n){return "सब देखें ("+n+")"},ahead:function(n){return "आप सुझाए गए रास्ते से आगे हैं (आप पाठ "+n+" पर हैं)। ऐसा कर सकते हैं: अगर कुछ समझ न आए, तो वहीं से दोहराएँ।"},
  backTo:"सुझाए गए पाठ पर लौटें",readAll:"पूरा पाठ पढ़ें",cont:function(s){return "जारी रखें: "+s},redo:"जाँच फिर से करें",start:"शुरू करें",
  exam:"परीक्षा",examNone:"आपने कोई परीक्षा नहीं चुनी है।",examNoneS:"अगर आप किसी परीक्षा की तैयारी कर रहे हैं, तो योजना परीक्षा के दिन तक जाती है।",chooseExam:"परीक्षा चुनें",
  examIn:function(n){return "दिन"},ready:function(d){return "इस रफ़्तार से आप लगभग "+d+" तक तैयार होंगे।"},margin:function(w){return w<=1?"आप ठीक समय पर पहुँचेंगे।":w+" हफ़्ते का समय बचेगा।"},late:function(w){return "इस रफ़्तार से आप परीक्षा के "+w+" हफ़्ते बाद पहुँचेंगे: थोड़ा ज़्यादा समय दें या बाद की तारीख़ चुनें।"},
  noDate:"परीक्षा की तारीख़ अभी नहीं चुनी गई।",sections:"हर हिस्से के अनुसार",sectionsSoon:"हिस्सों के अनुसार तैयारी (शब्द, व्याकरण, पढ़ना, सुनना) अभ्यास परीक्षाओं के साथ आती है।",
  sim:"पूरी अभ्यास परीक्षा",simS:"असली प्रारूप, समय के साथ",soon:"जल्द आ रहा है",mastery:"पास किए गए पाठों पर पकड़",planT:"आपकी योजना",
  onTrack:"योजना के अनुसार",ahead2:function(n){return n+" दिन आगे"},behind:function(n){return n+" दिन पीछे"},practice:"परीक्षा की तैयारी",
  cult:"संस्कृति",cultLead:(C.learn==="en"?"अंग्रेज़ी बोलने वाली दुनिया और भारत":"इटली और भारत")+" की तुलना: आदतें, खाना, काम, त्योहार और जहाज़ पर ज़िंदगी। हर कार्ड में सुनने के लिए शब्द और एक सवाल है।",
  all:"सब",readCount:function(a,b){return b+" में से "+a+" पढ़े"},stories:"कहानियाँ",storiesLead:"ऑडियो के साथ छोटी कहानियाँ: नए शब्दों के अर्थ दिए हैं, और अनुवाद तभी खोलें जब ज़रूरत हो।",afterL:function(n){return "पाठ "+n+" के बाद"},afterR:"दोहराव के बाद",mins:function(m){return m+" मिनट"},soonStories:"और कहानियाँ",soonT:"जल्द आ रहा है",playAll:"सब सुनें",stopAll:"रोकें",trAll:"अनुवाद",trOne:"अनुवाद करें",newWords:function(n){return "नए शब्द · "+n},storyQ:"क्या आप समझ गए?",storyDone:"पढ़ लिया",storyDoneT:"कहानी पढ़ ली",nextStory:"अगली कहानी",backCult:"संस्कृति पर लौटें",storyListen:"वाक्य सुनें",readMark:"पढ़ा गया",fromLesson:function(n){return "पाठ "+n},
  tools:"साधन",toolList:{flash:["फ़्लैशकार्ड","अंतराल पर दोहराव"],verbi:["क्रिया के रूप","क्रिया के सभी काल"],frasi:["काम के वाक्य","तैयार वाक्य"],vocab:["शब्दावली","कोर्स के सभी शब्द"]},
  dailyRev:["आज का दोहराव","वे शब्द जिन्हें आप भूलने वाले हैं"],
  settings:"सेटिंग्स",readingT:"पढ़ना और आवाज़",
  offT:"बिना इंटरनेट",offPages:"पाठ पहले से इस डिवाइस पर सहेजे हुए हैं।",offBtn:function(mb){return "कोर्स का ऑडियो डाउनलोड करें ("+mb+" MB)"},offBusy:function(a,b){return "डाउनलोड हो रहा है… "+b+" में से "+a}
  ,offDone:"तैयार: पाठ और ऑडियो बिना इंटरनेट के भी चलते हैं, समुद्र में भी।",offErr:"डाउनलोड रुक गया: अच्छे कनेक्शन के साथ फिर से कोशिश करें।",offVoice:"आवाज़ आपके डिवाइस की है: यह बिना इंटरनेट के भी चलती है।",voiceT:"आवाज़",voiceAuto:"अपने-आप",voiceTip:"",theme:"थीम",themes:["अपने-आप","हल्की","गहरी"],redoPlan:"योजना फिर से बनाएँ",changeCourse:"कोर्स या भाषा बदलें",reset:"सब मिटाकर फिर से शुरू करें",resetQ:"इस डिवाइस पर सहेजी गई योजना और प्रगति मिटा दें?",close:"बंद करें",back:"पीछे"},
tl:{locale:"fil-PH",tabs:["Ngayon","Kurso","Pagsusulit","Kultura","Kasangkapan"],hi:["Magandang umaga","Magandang hapon","Magandang gabi"],
  steps:{rec:"Mga salita at pangungusap noon",dlg:"Usapan",voc:"Mga salita",rule:"Gramatika",rev:"Balik-aral",snd:"Bigkas",cult:"Kultura",test:"Pagsubok",write:"Isulat sa kamay",scene:"Animadong eksena"},
  stepSub:{scene:"Opsiyonal · ang usapan bilang animasyon, saka ka gumanap",write:"Opsiyonal · isulat sa kamay ang mga bagong salita",rec:function(n,m){return n+" salita"+(m?" at "+m+" na pangungusap":"")+" mula sa mga naunang aralin"},dlg:"Makinig, magbasa, gumanap",voc:function(n){return n+" bagong salita"},snd:"Makinig at ulitin",cult:function(n){return n===1?"1 kard":n+" kard"},test:function(n){return n+" tanong · ina-update ang husay mo"}},
  lesson:function(n){return "Aralin "+n},review:"Balik-aral",min:"min",left:function(m){return "mga "+m+" min pa"},
  forToday:"Para ngayon",forTodaySub:function(m){return "Ang oras mo: "+m+" min"},resume:"Magpatuloy",go:"Tara",
  next:"Susunod na hakbang",reviewT:"Balik-aral ng mga salita",reviewS:function(n,m){return n+" salitang babalikan ngayon · mga "+m+" min"},reviewNone:"Walang babalikan ngayon: bumabalik ang bawat salita kapag malapit mo na itong makalimutan.",
  memT:"Ang memorya mo",memLearned:"salitang binabalikan",memSolid:"matibay na (bumabalik pagkalipas ng 3+ linggo)",memRet:function(p,n){return "Naaalala mo ang "+p+"% ng mga salitang binalikan pagkalipas ng isang linggo o higit pa ("+n+" pagsusuri sa nakaraang 60 araw)."},memNoRet:"Lalabas ang porsiyento ng naaalala pagkatapos ng 10 balik-aral na may pagitang hindi bababa sa isang linggo.",
  dayCult:"Kaalaman ng araw",read:"Basahin",week:"Linggo",days:"araw",canDo:"Kaya mo na",canDoEmpty:"Dito lalabas ang mga kaya mo nang gawin, habang pinapasa mo ang mga pagsubok ng mga aralin.",
  noPlan:"Gawin ang plano mo",noPlanS:"Tatlong tanong at malalaman mo kung kailan mo maaabot ang layunin.",
  course:"Ang kurso",here:"Nandito ka",todo:"Gagawin pa",inProg:function(a,b){return a+" sa "+b},verified:"Pasado",
  knowT:"Sa dulo, kaya mo na",introT:"Sa araling ito",stepsT:"Hakbang-hakbang",stepsS:"Ilang minuto lang ang bawat hakbang. Ito ang inirerekomendang ayos, pero puwede mo silang buksan sa anumang ayos.",rulesT:"Mga tuntunin",rulesS:"Pindutin ang isang tuntunin para basahin ito rito. Binubuksan ng «Magsanay» ang paliwanag kasama ang mga pagsasanay.",practiceBtn:"Magsanay",introR:"Panimula",wordsT:"Mga salita",wordsS:"Pindutin ang ▶ para makinig, pindutin ang salita para makita ang kahulugan.",showAll:function(n){return "Tingnan lahat ("+n+")"},ahead:function(n){return "Nauuna ka sa inirerekomendang daan (nasa aralin "+n+" ka). Puwede iyan: kung may hindi malinaw, magbalik-aral mula roon."},
  backTo:"Bumalik sa inirerekomendang aralin",readAll:"Basahin ang buong aralin",cont:function(s){return "Magpatuloy: "+s},redo:"Ulitin ang pagsubok",start:"Magsimula",
  exam:"Pagsusulit",examNone:"Wala ka pang napiling pagsusulit.",examNoneS:"Kung naghahanda ka para sa isang pagsusulit, aabot ang plano hanggang sa araw nito.",chooseExam:"Pumili ng pagsusulit",
  examIn:function(n){return "araw"},ready:function(d){return "Sa kasalukuyang bilis, handa ka bandang "+d+"."},margin:function(w){return w<=1?"Saktong aabot ka.":w+" linggong palugit."},late:function(w){return "Sa kasalukuyang bilis, aabot ka "+w+" linggo pagkatapos ng pagsusulit: maglaan ng kaunting dagdag na oras o pumili ng mas huling petsa."},
  noDate:"Wala pang napiling petsa ng pagsusulit.",sections:"Ayon sa bahagi",sectionsSoon:"Darating ang paghahanda ayon sa bahagi (bokabularyo, gramatika, pagbasa, pakikinig) kasama ang mga simulasyon ng pagsusulit.",
  sim:"Buong simulasyon",simS:"Tunay na format, may oras",soon:"Malapit na",mastery:"Husay sa mga pasadong aralin",planT:"Ang plano mo",
  onTrack:"Sakto sa plano",ahead2:function(n){return "Nauuna nang "+n+" araw"},behind:function(n){return "Nahuhuli nang "+n+" araw"},practice:"Paghahanda sa pagsusulit",
  cult:"Kultura",cultLead:"Magkatabi ang "+(C.learn==="en"?"mundong nagsasalita ng Ingles":"Italya")+" at Pilipinas: mga kaugalian, pagkain, trabaho, pista at buhay sa barko. Bawat kard ay may mga salitang pakikinggan at isang tanong.",
  all:"Lahat",readCount:function(a,b){return a+" sa "+b+" nabasa"},stories:"Mga kuwento",storiesLead:"Maiikling babasahin na may audio: may kahulugan ang mga bagong salita, at bubuksan mo lang ang salin kapag kailangan.",afterL:function(n){return "pagkatapos ng aralin "+n},afterR:"pagkatapos ng balik-aral",mins:function(m){return m+" min"},soonStories:"Iba pang kuwento",soonT:"Malapit na",playAll:"Pakinggan lahat",stopAll:"Itigil",trAll:"Salin",trOne:"Isalin",newWords:function(n){return "Mga bagong salita · "+n},storyQ:"Naintindihan mo ba?",storyDone:"Nabasa na",storyDoneT:"Nabasa na ang kuwento",nextStory:"Susunod na kuwento",backCult:"Bumalik sa Kultura",storyListen:"Pakinggan ang pangungusap",readMark:"Nabasa",fromLesson:function(n){return "Aralin "+n},
  tools:"Kasangkapan",toolList:{flash:["Flashcard","Balik-aral na may pagitan"],verbi:["Mga anyo ng pandiwa","Lahat ng panahunan"],frasi:["Mga handang parirala","Mga pangungusap na magagamit agad"],vocab:["Bokabularyo","Lahat ng salita ng kurso"]},
  dailyRev:["Balik-aral ngayong araw","Ang mga salitang malapit mo nang makalimutan"],
  settings:"Mga setting",readingT:"Pagbasa at boses",
  offT:"Offline",offPages:"Naka-save na sa device na ito ang mga aralin.",offBtn:function(mb){return "I-download ang audio ng kurso ("+mb+" MB)"},offBusy:function(a,b){return "Nagda-download… "+a+" sa "+b}
  ,offDone:"Handa na: gumagana ang mga aralin at audio kahit offline, kahit nasa laot.",offErr:"Naputol ang download: subukan muli kapag maayos ang koneksyon.",offVoice:"Boses ng device mo ito: gumagana rin kahit offline.",voiceT:"Boses",voiceAuto:"Awtomatiko",voiceTip:"",theme:"Tema",themes:["Awtomatiko","Maliwanag","Madilim"],redoPlan:"Gawin muli ang plano",changeCourse:"Palitan ang kurso o wika",reset:"Burahin lahat at magsimula muli",resetQ:"Burahin ang plano at progresong naka-save sa device na ito?",close:"Isara",back:"Bumalik"},
zh:{locale:"zh-CN",tabs:["今天","课程","考试","文化","工具"],hi:["早上好","下午好","晚上好"],
  steps:{rec:"复习旧词和句子",dlg:"对话",voc:"单词",rule:"语法",rev:"复习",snd:"发音",cult:"文化",test:"小测验",write:"手写单词",scene:"动画对话"},
  stepSub:{scene:"可选 · 看对话动画，再自己演一个角色",write:"可选 · 用 Apple Pencil 手写本课的新单词",rec:function(n,m){return "前几课的 "+n+" 个单词"+(m?"和 "+m+" 个句子":"")},dlg:"听、读、跟着说",voc:function(n){return n+" 个新单词"},snd:"听和跟读",cult:function(n){return n+" 张卡片"},test:function(n){return n+" 道题 · 更新掌握度"}},
  lesson:function(n){return "第 "+n+" 课"},review:"复习",min:"分钟",left:function(m){return "还剩约 "+m+" 分钟"},
  forToday:"今天",forTodaySub:function(m){return "你的时间："+m+" 分钟"},resume:"继续",go:"开始",
  next:"下一步",reviewT:"复习单词",reviewS:function(n,m){return "今天要复习 "+n+" 个单词 · 约 "+m+" 分钟"},reviewNone:"今天没有要复习的单词：每个词都会在你快要忘记时回来。",
  memT:"你的记忆",memLearned:"个单词在复习中",memSolid:"个已巩固（3 周以上后再复习）",memRet:function(p,n){return "间隔一周以上复习时，你记得 "+p+"% 的单词（最近 60 天共 "+n+" 次）。"},memNoRet:"至少间隔一周复习 10 次以后，这里会显示你的记忆率。",
  dayCult:"今日文化",read:"阅读",week:"本周",days:"天",canDo:"现在你能",canDoEmpty:"完成小测验后，这里会显示你学会做的事。",
  noPlan:"制定你的计划",noPlanS:"三个问题，就知道什么时候达到目标。",
  course:"课程",here:"你在这里",todo:"未开始",inProg:function(a,b){return a+" / "+b},verified:"已掌握",
  knowT:"学完后你能",introT:"这一课",stepsT:"一步一步学",stepsS:"每一步只需要几分钟。推荐按这个顺序，但你可以随意打开。",rulesT:"语法规则",rulesS:"点一条规则就在这里阅读。「练习」会打开讲解和练习。",practiceBtn:"练习",introR:"导入",wordsT:"单词",wordsS:"点 ▶ 听发音，点单词看意思。",showAll:function(n){return "显示全部（"+n+"）"},ahead:function(n){return "你比推荐的进度走得快（推荐第 "+n+" 课）。可以继续；如果有不懂的，回去复习。"},
  backTo:"回到推荐的课",readAll:"阅读整课内容",cont:function(s){return "继续："+s},redo:"再做一次小测验",start:"开始",
  exam:"考试",examNone:"你还没有选择考试。",examNoneS:"如果你在准备考试，计划会一直安排到考试那天。",chooseExam:"选择考试",
  examIn:function(){return "天"},ready:function(d){return "按现在的节奏，大约 "+d+" 准备好。"},margin:function(w){return w<=1?"刚好赶上。":"比考试提前 "+w+" 周。"},late:function(w){return "按现在的节奏，会比考试晚 "+w+" 周：每天多学一点，或者选择下一次考试。"},
  noDate:"还没有选择考试日期。",sections:"各部分",sectionsSoon:"各部分的准备情况（词汇、语法、阅读、听力）会和模拟考试一起推出。",
  sim:"完整模拟考试",simS:"真实格式，限时",soon:"即将推出",mastery:"已完成小测验的掌握度",planT:"你的计划",
  onTrack:"按计划进行",ahead2:function(n){return "提前 "+n+" 天"},behind:function(n){return "落后 "+n+" 天"},practice:"考前训练",
  cult:"文化",cultLead:"意大利和中国对比：习惯、饮食、工作、节日。每张卡片都有可以听的单词和一个问题。",
  all:"全部",readCount:function(a,b){return "已读 "+a+" / "+b},stories:"故事",storiesLead:"有录音的短篇阅读：生词都有解释，翻译需要时再打开。",afterL:function(n){return "学完第 "+n+" 课"},afterR:"复习之后",mins:function(m){return m+" 分钟"},soonStories:"更多故事",soonT:"即将推出",playAll:"全部播放",stopAll:"停止",trAll:"翻译",trOne:"翻译",newWords:function(n){return "生词 · "+n},storyQ:"读懂了吗？",storyDone:"已读",storyDoneT:"故事已读完",nextStory:"下一个故事",backCult:"回到文化",storyListen:"听这句话",readMark:"已读",fromLesson:function(n){return "第 "+n+" 课"},
  tools:"工具",toolList:{flash:["单词卡","间隔重复"],verbi:["动词变位","所有动词形式"],frasi:["常用句","现成的句子"],vocab:["词汇表","课程里的所有单词"]},
  dailyRev:["今日复习","快要忘记的单词"],
  settings:"设置",readingT:"阅读和语音",
  offT:"离线使用",offPages:"课程页面已保存在这台设备上。",offBtn:function(mb){return "下载课程音频（"+mb+" MB）"},offBusy:function(a,b){return "正在下载… "+a+" / "+b}
  ,offDone:"完成：没有网络也能上课和听音频。",offErr:"下载中断：请在网络稳定时重试。",offVoice:"使用设备自带的语音，没有网络也能用。",voiceT:"中文语音",voiceAuto:"自动",voiceTip:"在 iPhone 上，最自然的是「高品质」或「增强」中文语音：可在 设置 › 辅助功能 › 朗读内容 › 声音 › 中文（中国大陆） 免费下载，然后在这里选择。",theme:"主题",themes:["自动","浅色","深色"],redoPlan:"重新制定计划",changeCourse:"更换课程或语言",reset:"清除全部并重新开始",resetQ:"清除本设备上保存的计划和进度？",close:"关闭",back:"返回"}
}[C.speak];

function q(s,r){return (r||document).querySelector(s)}
function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function h(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(d,o){try{return new Intl.DateTimeFormat(S.locale,o||{day:"numeric",month:"long",year:"numeric"}).format(d)}catch(e){return M.iso(d)}}
function icon(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var I={
  today:icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  course:icon('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/>'),
  exam:icon('<path d="M5 3h10l4 4v14H5z"/><path d="M9 13l2.5 2.5L16 10"/>'),
  cult:icon('<path d="M3 10l9-6 9 6"/><path d="M5 10v9h14v-9M9 19v-5h6v5"/>'),
  tools:icon('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
  gear:icon('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>'),
  back:icon('<path d="M15 6l-6 6 6 6"/>'),arrow:icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),check:icon('<path d="M5 12l5 5 9-10"/>'),
  dlg:icon('<path d="M3 12a9 9 0 1 1 4 7.5L3 21l1.5-4A9 9 0 0 1 3 12z"/>'),voc:icon('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>'),
  rule:icon('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'),rev:icon('<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>'),
  snd:icon('<path d="M3 12h3l3-7 4 14 3-7h5"/>'),cultS:icon('<path d="M3 10l9-6 9 6M5 10v9h14v-9"/>'),test:icon('<path d="M5 3h10l4 4v14H5z"/><path d="M9 13l2.5 2.5L16 10"/>'),
  cards:icon('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'),
  scene:icon('<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 8l16-4 1 3M10.5 12v5l4-2.5z"/>'),write:icon('<path d="M4 20l1-5L15 5l4 4L9 19z"/><path d="M13 7l4 4"/>')
};

/* ---------- course data helpers ---------- */
function title(U){return ZH?U.zh:U.t}
function subT(U){return ZH?U.it:U.j}
function kick(U){var lv=(WORLDS[U.w-1]||{}).level||"";return (U.kind==="lesson"?S.lesson(U.n):S.review)+" · "+lv}
function stepMinutes(id,st){
  if(st.k==="dlg")return 6;
  if(st.k==="voc")return Math.max(4,Math.round(lessonWords(id).length*0.4));
  if(st.k==="rec")return 5;
  if(st.k==="rule"||st.k==="rev"){var t=0;st.n.forEach(function(n){t+=tlen(n)});return Math.max(4,Math.min(15,Math.round(t/260)+(st.k==="rule"&&st.i===st.of-1?3:0)))}
  if(st.k==="snd")return 5;
  if(st.k==="write")return 6;
  if(st.k==="scene")return 4;
  if(st.k==="cult")return 3*(CULT[id]||[]).length;
  return Math.round(exSplit(id).t.length*0.6)+2}
function stepDone(id,st){return st.k==="test"?!!(P.sc[id]):!!(P.done[id]&&P.done[id][st.key])}
function info(id){var all=stepsOf(id),ss=all.filter(function(st){return !st.opt}),tot=0,left=0,done=0;ss.forEach(function(st){var m=stepMinutes(id,st);tot+=m;if(stepDone(id,st))done++;else left+=m});
  var sc=P.sc[id],pc=sc?Math.round(sc[0]/Math.max(1,sc[1])*100):null;
  return {steps:all,tot:tot,left:left,done:done,n:ss.length,pc:pc,verified:pc!=null&&pc>=70,started:done>0}}
function nextOf(id){var ss=stepsOf(id).filter(function(st){return !st.opt});for(var i=0;i<ss.length;i++)if(!stepDone(id,ss[i]))return ss[i];return null}
function hereIdx(){for(var i=0;i<UNITS.length;i++){var U=UNITS[i];if(U.w<(P.skip||1))continue;if(!info(U.id).verified)return i}return -1}
function canDo(id){var s=sec(id),cd=s&&q("ul.cando",s);if(!cd)return [];
  return qa("li:not(.cnt)",cd).map(function(li){var x=li.cloneNode(true);qa("input,rt,.ro-i,.ro,.wro",x).forEach(function(e){e.remove()});return x.textContent.replace(/\s+/g," ").trim()}).filter(Boolean)}
function stepSub(id,st){var d=S.stepSub[st.k];
  if(st.k==="write"||st.k==="scene")return d||"";
  if(st.k==="voc")return d(lessonWords(id).length);
  if(st.k==="rec")return d(recWords(id).length,typeof recPhrases==="function"?recPhrases(id).length:0);
  if(st.k==="cult")return d((CULT[id]||[]).length);
  if(st.k==="test")return d(exSplit(id).t.length);
  if(st.k==="rule"||st.k==="rev"){var hd=null;st.n.some(function(n){if(n.matches&&n.matches("h3")){hd=n;return true}var x=n.querySelector&&n.querySelector("h3");if(x){hd=x;return true}return false});
    if(hd){var c=hd.cloneNode(true);qa("rt,.ro-i,.wro",c).forEach(function(e){e.remove()});return c.textContent.replace(/\s+/g," ").trim()}return ""}
  return typeof d==="string"?d:""}
function stepLabel(st){return S.steps[st.k]+(st.of>1?" "+(st.i+1)+"/"+st.of:"")}

/* ---------- culture ---------- */
var CK=KEY+"-cultread";
function cultRead(){return M.store.get(CK)||{}}
function allCult(){var out=[];UNITS.forEach(function(U){(CULT[U.id]||[]).forEach(function(c,i){out.push({c:c,u:U,key:U.id+":"+i})})});return out}
function plainCult(c){var t=document.createElement("div");t.innerHTML=cultHTML(c);qa("rt,.ro-i,.ro,.wro",t).forEach(function(e){e.remove()});
  var p=qa(".cc-body > p",t).filter(function(x){return !x.classList.contains("cc-it")})[0];return p?p.textContent.replace(/\s+/g," ").trim():""}
function dayCult(){var all=allCult();if(!all.length)return null;var hi=Math.max(0,hereIdx());
  var pool=all.filter(function(x){return UNITS.indexOf(x.u)<=hi+2});if(!pool.length)pool=all;
  var d=M.today(),n=d.getFullYear()*372+d.getMonth()*31+d.getDate();return pool[n%pool.length]}
function openCult(x){var c=x.c;
  runStage({title:S.cult+" · "+title(x.u),color:x.u.color,pages:[{gate:!!c.q,draw:function(box,rel){box.innerHTML=cultHTML(c);
    if(c.q){var d=document.createElement("div");d.className="drill cc-q";box.appendChild(d);renderSet(d,{items:[c.q],one:true,head:{zh:"问题",es:"Pregunta",hi:"सवाल",tl:"Tanong"}[UI]||"Domanda",onDone:function(){rel()}})}},go:S.close}],
    done:function(){var r=cultRead();r[x.key]=1;M.store.set(CK,r);render()}})}
function cultCard(x,big){var r=cultRead()[x.key];
  return '<button class="mp-cc'+(big?' big':'')+'" data-ck="'+h(x.key)+'"><span class="art t-'+x.u.color+'">'+(x.c.s?'<svg viewBox="0 0 320 180" aria-hidden="true"><use href="#sc-'+x.c.s+'"/></svg>':'')+'</span>'+
    '<span class="tx"><b>'+h(x.c.t)+'</b>'+(big?'<small>'+h(plainCult(x.c).slice(0,140))+'…</small>':'')+'<em>'+h(x.u.kind==="lesson"?S.fromLesson(x.u.n):S.review)+(r?' · ✓ '+h(S.readMark):'')+'</em></span></button>'}
function bindCult(root){qa("[data-ck]",root).forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-ck");allCult().forEach(function(x){if(x.key===k)openCult(x)})}})}

/* ---------- stories: short graded readings (courses/<id>/src/reads.js) ----------
   Words come from the lessons up to «after»; the few new ones are glossed. Translations stay hidden until asked. */
var RK=KEY+"-reads",READ=typeof READS!=="undefined"?READS:[],storyPl=null;
function readsDone(){return M.store.get(RK)||{}}
function sLine(t){return typeof jLine==="function"?jLine(t):'<span lang="'+LL+'">'+itHTML(t)+'</span>'}
function sWord(t){return typeof jpHTML==="function"?'<span lang="'+LL+'">'+jpHTML(t)+'</span>':'<span lang="'+LL+'">'+itHTML(t)+'</span>'}
function sRich(t){return typeof mixHTML==="function"?mixHTML(t):h(t)}
/* new words get a meaning on tap and hover, unless the course already has one */
READ.forEach(function(r){(r.gloss||[]).forEach(function(g){
  var k=ZH&&typeof norm==="function"?norm(g[0]):g[0];if(!DICT[k])DICT[k]=g[1];
  if(!ZH&&typeof jsurf==="function"){var sf=jsurf(g[0]);if(!DICT[sf])DICT[sf]=g[1]}})});
function storyAfter(r){var U=UNITS.filter(function(u){return u.id===r.after})[0];return U?(U.kind==="lesson"?S.afterL(U.n):S.afterR):""}
var SCOL=["red","blue","green","yellow","pink"];
function storyCard(r,i){var d=readsDone()[r.id];
  return '<a class="mp-story" href="#/racconto/'+h(r.id)+'"><span class="art t-'+SCOL[i%5]+'"><span class="j'+(!ZH&&r.j.length>5?' long':'')+'" lang="'+(ZH?"it":LL)+'">'+h(r.j)+'</span></span>'+
    '<span class="tx"><b>'+h(r.t)+'</b><em>'+h(r.kind+" · "+storyAfter(r))+'</em><em>'+h(S.mins(r.min))+(d?' · ✓ '+h(S.storyDone):'')+'</em></span></a>'}
function storiesBlock(){if(!READ.length)return "";
  return '<h2 class="mp-h2">'+h(S.stories)+'</h2><p class="mp-lead mp-lead0">'+h(S.storiesLead)+'</p><div class="mp-sgrid">'+READ.map(storyCard).join("")+
    '<div class="mp-story soon" aria-disabled="true"><span class="art"><span class="j" aria-hidden="true">…</span></span><span class="tx"><b>'+h(S.soonStories)+'</b><em>'+h(S.soonT)+'</em></span></div></div>'}
function vStory(id){var r=READ.filter(function(x){return x.id===id})[0];if(!r){location.replace("#/cultura");return}
  var i=READ.indexOf(r),nx=READ[i+1]||READ[0],tl={zh:"zh-CN",es:"es",hi:"hi",tl:"fil"}[UI]||"it";
  var html='<div class="mp-readbar"><a class="mp-ib" href="#/cultura" aria-label="'+h(S.backCult)+'">'+I.back+'</a><b>'+h(S.stories)+'</b><button class="mp-ib" id="mpset" aria-label="'+h(S.settings)+'">'+I.gear+'</button></div>'+
    '<header class="mp-sh"><div class="mp-k">'+h(r.kind+" · "+storyAfter(r)+" · "+S.mins(r.min))+'</div><h1 tabindex="-1">'+h(r.t)+'</h1><p class="j" lang="'+(ZH?"it":LL)+'">'+h(r.j)+'</p></header>'+
    '<p class="mp-lead">'+sRich(r.intro)+'</p>'+
    (r.gloss&&r.gloss.length?'<details class="mp-gl"><summary>'+h(S.newWords(r.gloss.length))+'</summary><ul>'+r.gloss.map(function(g){return '<li>'+sWord(g[0])+'<span lang="'+tl+'">'+h(g[1])+'</span></li>'}).join("")+'</ul></details>':'')+
    '<div class="mp-sctl"><button class="mp-cta" id="spl">'+SPK+'<span>'+h(S.playAll)+'</span></button><button class="mp-chip" id="str" aria-pressed="false">'+h(S.trAll)+'</button></div>'+
    '<div class="mp-stext" id="stx">'+r.lines.map(function(l,k){return '<div class="mp-sl" data-i="'+k+'"><div class="sb"><div class="it-l">'+sLine(l[0])+'</div>'+
      '<p class="stt" lang="'+tl+'" id="stt'+k+'">'+h(l[1])+'</p><button class="trb" aria-expanded="false" aria-controls="stt'+k+'">'+h(S.trOne)+'</button></div>'+
      '<button class="say" data-say="'+h(l[0])+'" aria-label="'+h(S.storyListen)+'">'+SPK+'</button></div>'}).join("")+'</div>'+
    '<h2 class="mp-h2">'+h(S.storyQ)+'</h2><div class="drill mp-sq" id="sq"></div><div id="sdone"></div>';
  show(html);
  var lines=qa(".mp-sl",view),pb=q("#spl",view),stx=q("#stx",view),tb=q("#str",view);
  if(storyPl)storyPl.stop(true);
  storyPl=Player(function(){return lines.map(function(el,k){return {el:el,say:r.lines[k][0],mine:false}})},
    {busy:function(){pb.innerHTML='<span aria-hidden="true">■</span><span>'+h(S.stopAll)+'</span>';pb.dataset.on="1"},idle:function(){pb.innerHTML=SPK+'<span>'+h(S.playAll)+'</span>';pb.dataset.on=""}});
  var pl=storyPl;pb.onclick=function(){if(pb.dataset.on)pl.stop();else pl.play()};
  tb.onclick=function(){var on=tb.getAttribute("aria-pressed")!=="true";tb.setAttribute("aria-pressed",String(on));tb.classList.toggle("on",on);stx.classList.toggle("tr-on",on)};
  lines.forEach(function(el){var b=q(".trb",el);b.onclick=function(){var on=!el.classList.contains("open");el.classList.toggle("open",on);b.setAttribute("aria-expanded",String(on))}});
  function finish(){var box=q("#sdone",view);box.innerHTML='<div class="mp-card mp-sdone"><p class="mp-p"><b>✓ '+h(S.storyDoneT)+'</b></p>'+(READ.length>1?'<p class="mp-p">'+h(S.nextStory)+': <b>'+h(nx.t)+'</b></p><a class="mp-cta" href="#/racconto/'+h(nx.id)+'">'+h(S.nextStory)+I.arrow+'</a>':'')+'<a class="mp-cta alt" href="#/cultura">'+h(S.backCult)+'</a></div>'}
  renderSet(q("#sq",view),{items:(r.q||[]).map(function(x){var o=x.o.slice(),c=o.splice(x.a||0,1)[0];return {q:x.q,o:[c].concat(o)}}),one:true,head:"",
    onDone:function(){var d=readsDone();d[r.id]=Date.now();M.store.set(RK,d);finish()}});
  if(readsDone()[r.id])finish()}
window.addEventListener("hashchange",function(){if(storyPl&&!/^#\/racconto\//.test(location.hash)){storyPl.stop();storyPl=null}});

/* ---------- plan ---------- */
function myPlan(){return M.load().plans[C.id]||null}
function weekActive(){var mon=M.addDays(M.today(),-((M.today().getDay()+6)%7)),n=0,cells="";
  var lbl=ZH?["一","二","三","四","五","六","日"]:UI==="es"?["L","M","X","J","V","S","D"]:UI==="hi"?["सो","मं","बु","गु","शु","श","र"]:UI==="tl"?["L","M","M","H","B","S","L"]:["L","M","M","G","V","S","D"];
  for(var i=0;i<7;i++){var d=M.addDays(mon,i),on=!!P.days[M.iso(d)];if(on)n++;cells+='<span class="'+(on?'on':'')+(M.daysBetween(d,M.today())===0?' td':'')+'"><i></i>'+lbl[i]+'</span>'}
  return {n:n,html:cells}}

/* ---------- layout ---------- */
var root=document.createElement("div");root.id="mpapp";document.body.appendChild(root);
var view=document.createElement("div");view.className="mp-view";root.appendChild(view);
var TABS=[["oggi","today"],["corso","course"],["esame","exam"],["cultura","cult"],["strumenti","tools"]];
var bar=document.createElement("nav");bar.className="mp-tabs";bar.setAttribute("aria-label",S.course);
bar.innerHTML=TABS.map(function(t,i){return '<a href="#/'+t[0]+'" data-tab="'+t[0]+'">'+'<i>'+I[t[1]]+'</i><span>'+h(S.tabs[i])+'</span></a>'}).join("");
root.appendChild(bar);
document.documentElement.classList.add("mp");
/* horizontal rows of chips scroll with a mouse wheel too (on a phone they scroll with the finger) */
document.addEventListener("wheel",function(e){var r=e.target.closest&&e.target.closest(".mp-chips");if(!r||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||r.scrollWidth<=r.clientWidth)return;
  var max=r.scrollWidth-r.clientWidth;if((e.deltaY<0&&r.scrollLeft<=0)||(e.deltaY>0&&r.scrollLeft>=max))return;r.scrollLeft+=e.deltaY;e.preventDefault()},{passive:false});

function head(kick,ttl,extra){return '<header class="mp-h"><div>'+(kick?'<div class="mp-k">'+h(kick)+'</div>':'')+'<h1 tabindex="-1">'+h(ttl)+'</h1></div>'+(extra||'<button class="mp-ib" id="mpset" aria-label="'+h(S.settings)+'">'+I.gear+'</button>')+'</header>'}
function route(){var r=(location.hash||"").replace(/^#\/?/,"");return r||"oggi"}
function render(){
  var r=route(),parts=r.split("/"),tab=parts[0];
  if(document.getElementById(r)&&parts.length===1&&!/^(oggi|corso|esame|cultura|strumenti)$/.test(r)){var U0=UNITS.filter(function(u){return u.id===r})[0];location.replace(U0?"#/l/"+r:"#/leggi/"+r);return}
  if(r==="mappa"||r==="top"){location.replace("#/oggi");return}
  document.documentElement.classList.toggle("mp-read",tab==="leggi");
  qa(".mp-target").forEach(function(e){e.classList.remove("mp-target")});
  var active=tab==="racconto"?"cultura":tab==="simres"||tab==="simrev"?"esame":tab==="l"?"corso":tab==="leggi"?(UNITS.some(function(u){return u.id===parts[1]})?"corso":"strumenti"):tab;
  qa("[data-tab]",bar).forEach(function(a){var on=a.getAttribute("data-tab")===active;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  ({oggi:vToday,corso:vCourse,l:function(){vLesson(parts[1])},esame:vExam,cultura:vCult,strumenti:vTools,leggi:function(){vRead(parts[1])},racconto:function(){vStory(parts[1])},simres:function(){vSimRes(parts[1])},simrev:function(){vSimRev(parts[1])}}[tab]||vToday)();
  var st=q("#mpset",view);if(st)st.onclick=openSettings;
  if(!mstack.length){var h1=q("h1",view);if(h1)try{h1.focus({preventScroll:true})}catch(e){}}
  if(window.mpSplashReady)mpSplashReady()}
function show(html){view.innerHTML=html;view.classList.toggle("mp-wide",!!q(".mp-cols",view));window.scrollTo(0,0)}
window.addEventListener("hashchange",render);
/* the course engine calls these after a step: refresh our view instead of the old map/sheet */
drawPath=function(){if(!stCur)render()};
openSheet=function(){render()};

/* ---------- Oggi ---------- */
function vToday(){
  var p=myPlan(),hr=new Date().getHours(),hi=S.hi[hr<13?0:hr<18?1:2];
  var i=hereIdx(),U=i>=0?UNITS[i]:null,nx=U&&nextOf(U.id),inf=U&&info(U.id);
  var pool=reviewWords(),rp=pool.length>=4?SRS.plan(pool):{n:0},rw=rp.n,rmin=Math.max(1,Math.round(Math.min(20,rw)*0.25)),dc=dayCult(),wk=weekActive();
  var html=head(fmt(new Date(),{weekday:"long",day:"numeric",month:"long"}),hi);
  /* one next step, big; everything else waits below */
  html+='<div class="mp-cols mp-cols-t"><div class="mp-main">';
  var rev='<button class="mp-blk" id="mprev"><span class="n">↻</span><span><b>'+h(S.reviewT)+'</b><small>'+h(S.reviewS(rw,rmin))+'</small></span><em>'+I.arrow+'</em></button>';
  html+='<section class="mp-today mp-hero hc-blue"><div class="mp-k">'+h(S.forToday)+(p?' · '+h(S.forTodaySub(p.mins)):'')+'</div>';
  if(U&&nx)html+='<button class="mp-hgo" id="mpnext"><span class="n">'+(U.kind==="lesson"?U.n:"★")+'</span><b>'+h(title(U))+'</b><small>'+h(S.next+": "+stepLabel(nx))+' · '+stepMinutes(U.id,nx)+' '+h(S.min)+'</small></button><button class="mp-cta" id="mpgo">'+h(S.resume)+I.arrow+'</button>';
  else if(rw>0)html+=rev;
  html+='</section>';
  if(U&&nx&&rw>0)html+='<div class="mp-more">'+rev+'</div>';
  html+='</div><div class="mp-side">';
  html+='<div class="mp-row2"><div class="mp-tile"><span class="mp-lbl">'+h(S.week)+'</span><div class="mp-big">'+wk.n+'<small> / 6 '+h(S.days)+'</small></div><div class="mp-week">'+wk.html+'</div></div>';
  if(p){var pl=M.plan(C,p,P),ex=pl.ex;
    if(ex&&pl.examDate){var left=M.daysBetween(M.today(),pl.examDate);html+='<a class="mp-tile mp-ex" href="#/esame"><span class="mp-lbl">'+h(ex.name)+'</span><div class="mp-big">'+Math.max(0,left)+'<small> '+h(S.examIn(left))+'</small></div><p>'+h(HASEX&&readiness(curExam(ex)).total!=null?EXS.estShort(readiness(curExam(ex)).total,SCH(curExam(ex)).total,SCH(curExam(ex)).pass):(pl.marginW>=0?S.margin(pl.marginW):S.late(-pl.marginW).split(":")[0]))+'</p></a>'}
    else{var stt=M.status(C,p,P);html+='<a class="mp-tile" href="#/esame"><span class="mp-lbl">'+h(S.planT)+'</span><div class="mp-big" style="font-size:20px;line-height:1.2">'+h(Math.abs(stt)<=2?S.onTrack:stt>0?S.ahead2(stt):S.behind(-stt))+'</div><p>'+h(S.ready(fmt(pl.ready,{month:"long",year:"numeric"})))+'</p></a>'}}
  else html+='<a class="mp-tile" href="../../#/corso"><span class="mp-lbl">'+h(S.planT)+'</span><div class="mp-big" style="font-size:19px;line-height:1.2">'+h(S.noPlan)+'</div><p>'+h(S.noPlanS)+'</p></a>';
  html+='</div>';
  if(dc)html+='<h2 class="mp-h2">'+h(S.dayCult)+'</h2>'+cultCard(dc,true);
  var cds=[];for(var k=UNITS.length-1;k>=0&&cds.length<3;k--){if(info(UNITS[k].id).verified)canDo(UNITS[k].id).slice(0,3-cds.length).forEach(function(t){cds.push(t)})}
  html+='<h2 class="mp-h2">'+h(S.canDo)+'</h2><div class="mp-card mp-cando">'+(cds.length?cds.map(function(t){return '<div><span>✓</span>'+h(t)+'</div>'}).join(""):'<p>'+h(S.canDoEmpty)+'</p>')+'</div>';
  var ms=pool.length?SRS.stats(pool):{learned:0};
  if(ms.learned)html+='<h2 class="mp-h2">'+h(S.memT)+'</h2><div class="mp-card mp-mem"><div class="mp-memn"><div><b>'+ms.learned+'</b><small>'+h(S.memLearned)+'</small></div><div><b>'+ms.solid+'</b><small>'+h(S.memSolid)+'</small></div></div><p>'+h(ms.retention!=null?S.memRet(ms.retention,ms.checks):S.memNoRet)+'</p>'+(rw===0?'<p class="mp-memz">'+h(S.reviewNone)+'</p>':'')+'</div>';
  html+='</div></div>';
  show(html);
  var a=q("#mpnext",view),g=q("#mpgo",view);if(a&&U)a.onclick=g.onclick=function(){openStep(U.id,nx.key)};
  var rv=q("#mprev",view);if(rv)rv.onclick=function(){openReview()};
  bindCult(view)}

/* ---------- Corso ---------- */
function vCourse(){
  var hi=hereIdx(),html=head(C.native+" · "+(WORLDS[0]||{}).level+" → "+(WORLDS[WORLDS.length-1]||{}).level,S.course);
  html+='<div class="mp-chips">'+WORLDS.map(function(W,wi){return '<a href="#mpw'+(wi+1)+'" class="mp-chip">'+h(W.level+" · "+W.title.replace(/^[^·]*·\s*/,""))+'</a>'}).join("")+'</div>';
  WORLDS.forEach(function(W,wi){var w=wi+1,us=UNITS.filter(function(u){return u.w===w}),vd=us.filter(function(u){return info(u.id).verified}).length;
    html+='<section class="mp-part" id="mpw'+w+'"><div class="hd hc-'+["red","blue","green"][wi%3]+'"><b><span class="lv">'+h(W.level)+'</span>'+h(W.title.replace(/^[^·]*·\s*/,""))+'</b><small>'+vd+' / '+us.length+'</small></div>';
    us.forEach(function(U){var inf=info(U.id),isH=UNITS.indexOf(U)===hi;
      var st=inf.verified?'<span class="mp-st v">✓ '+inf.pc+'%</span>':inf.pc!=null?'<span class="mp-st w">'+inf.pc+'%</span>':inf.started?'<span class="mp-st e">'+h(S.inProg(inf.done,inf.n))+'</span>':'<span class="mp-st r">'+h(S.todo)+'</span>';
      html+='<a class="mp-les'+(isH?' here':'')+'" href="#/l/'+U.id+'"><span class="num t-'+U.color+'">'+(U.kind==="lesson"?U.n:"★")+'</span><span>'+(isH?'<em>'+h(S.here)+'</em>':'')+'<b>'+h(title(U))+'</b><small'+(ZH?' lang="it"':' lang="'+LL+'"')+'>'+h(subT(U))+'</small><small> · '+inf.tot+' '+h(S.min)+'</small></span>'+st+'</a>'});
    html+='</section>'});
  show(html);
  qa(".mp-chip",view).forEach(function(a){a.onclick=function(e){e.preventDefault();var t=document.getElementById(a.getAttribute("href").slice(1));if(t)t.scrollIntoView({behavior:"smooth",block:"start"})}})}

/* ---------- Lezione ---------- */
/* rules of a lesson, split at each h3: what the learner can open and read on the lesson page */
function ruleGroups(id,steps){var gs=[],cur=null;
  function clean(el){var c=el.cloneNode(true);qa("rt,.ro-i,.ro,.wro",c).forEach(function(e){e.remove()});return c.textContent.replace(/\s+/g," ").trim()}
  bodyNodes(id).forEach(function(n){
    var t=n.matches("h3")?n:n.matches("details")?q("summary",n):q("h3",n);
    if(t){cur={t:t,box:n,nodes:[n],scopri:n.matches("details")};gs.push(cur)}
    else{if(!cur){cur={t:null,nodes:[]};gs.push(cur)}cur.nodes.push(n)}});
  gs.forEach(function(g){var st=steps.filter(function(x){return (x.k==="rule"||x.k==="rev")&&x.n.indexOf(g.nodes[0])>=0})[0];g.key=st?st.key:null;
    g.title=g.t?clean(g.t):S.introR;
    var p=null;g.nodes.some(function(n){p=n.matches("p")?n:q("p",n);if(p&&g.t&&g.t.contains(p))p=null;return !!p});g.ex=p?clean(p):""});
  return gs.filter(function(g){return g.nodes.length})}
function vLesson(id){
  var U=UNITS.filter(function(u){return u.id===id})[0];if(!U){location.replace("#/corso");return}
  var inf=info(id),nx=nextOf(id),hi=hereIdx(),idx=UNITS.indexOf(U),cds=canDo(id),s0=sec(id),lead=s0&&q("p.lead",s0);
  var pc=Math.round(inf.done/inf.n*100),rg=ruleGroups(id,inf.steps),nw=(VOC[id]||[]).length;
  var html='<section class="mp-lhero hc-'+U.color+'"><a class="mp-ib mp-back" href="#/corso" aria-label="'+h(S.back)+'">'+I.back+'</a>'+
    '<div class="mp-k">'+h(kick(U))+'</div><h1 tabindex="-1">'+h(title(U))+'</h1><div class="sub" lang="'+(ZH?"it":LL)+'">'+h(subT(U))+'</div>'+
    '<div class="pb"><span><i style="width:'+pc+'%"></i></span>'+pc+'% · '+h(S.left(inf.left))+'</div></section>';
  html+='<div class="mp-cols"><div class="mp-main">';
  if(hi>=0&&idx>hi+1)html+='<div class="mp-hint">'+h(S.ahead(UNITS[hi].kind==="lesson"?UNITS[hi].n:title(UNITS[hi])))+' <a href="#/l/'+UNITS[hi].id+'">'+h(S.backTo)+' ›</a></div>';
  if(lead||cds.length){html+='<section class="mp-card mp-intro"><h2 class="mp-h3">'+h(S.introT)+'</h2><div id="mplead"></div>';
    if(cds.length)html+='<div class="mp-know"><b>'+h(S.knowT)+'</b><ul>'+cds.slice(0,5).map(function(t){return '<li>'+h(t)+'</li>'}).join("")+'</ul></div>';
    html+='</section>'}
  html+='<h2 class="mp-h2">'+h(S.stepsT)+'</h2><p class="mp-sub">'+h(S.stepsS)+'</p>';
  html+='<div class="mp-secs">'+inf.steps.map(function(st){var dn=stepDone(id,st),now=nx&&st.key===nx.key,m=stepMinutes(id,st),ic=I[st.k==="cult"?"cultS":st.k==="rec"?"rev":st.k]||I.rule;
    var right=st.k==="test"&&inf.pc!=null?(inf.verified?'✓ ':'')+inf.pc+'%':dn?'✓ '+m+' '+S.min:m+' '+S.min;
    return '<button class="mp-sec'+(dn?' done':'')+(now?' now':'')+'" data-k="'+st.key+'"><span class="ic">'+(dn?I.check:ic)+'</span><span><b>'+h(stepLabel(st))+'</b><small>'+h(stepSub(id,st))+'</small></span><em>'+h(right)+'</em></button>'}).join("")+'</div>';
  html+='<button class="mp-cta" id="mpgo">'+h(nx?(inf.started?S.cont(stepLabel(nx)):S.start):S.redo)+I.arrow+'</button>';
  html+='</div><aside class="mp-side">';
  if(rg.length){html+='<h2 class="mp-h2">'+h(S.rulesT)+'</h2><p class="mp-sub">'+h(S.rulesS)+'</p><div class="mp-rules">'+
    rg.map(function(g,i){return '<details class="mp-rule'+(g.scopri?' mp-q':'')+'" data-g="'+i+'"><summary><span class="n">'+(g.scopri?'?':(i+1-rg.slice(0,i).filter(function(x){return x.scopri}).length))+'</span><span><b>'+h(g.title)+'</b>'+(g.ex?'<small>'+h(g.ex.slice(0,110))+(g.ex.length>110?'…':'')+'</small>':'')+'</span></summary><div class="mp-rbody"></div>'+
      (g.key?'<button class="mp-mini" data-k="'+g.key+'">'+h(S.practiceBtn)+I.arrow+'</button>':'')+'</details>'}).join("")+'</div>'}
  if(nw){html+='<h2 class="mp-h2">'+h(S.wordsT)+' <small class="mp-cnt">'+nw+'</small></h2><p class="mp-sub">'+h(S.wordsS)+'</p><div class="mp-card mp-words"><div class="words mp-wclip" data-voc="'+id+'"></div>'+
    (nw>8?'<button class="mp-mini alt" id="mpwall">'+h(S.showAll(nw))+'</button>':'')+'</div>'}
  html+='<a class="mp-link" href="#/leggi/'+id+'">'+h(S.readAll)+' ›</a>';
  html+='</aside></div>';
  show(html);
  var ld=q("#mplead",view);if(ld&&lead){var lc=lead.cloneNode(true);lc.classList.add("mp-leadp");ld.appendChild(lc)}
  qa(".mp-rule",view).forEach(function(d){d.addEventListener("toggle",function(){var b=q(".mp-rbody",d);if(d.open&&!b.firstChild){var g=rg[+d.getAttribute("data-g")];
    var src=g.scopri?Array.prototype.filter.call(g.box.children,function(c){return !c.matches("summary")}):g.nodes.filter(function(n){return n!==g.t});
    var cl=cloneNodes(src);
    if(g.t&&!g.scopri){var hh=q("h3",cl);if(hh)hh.remove()}
    qa("details",cl).forEach(function(x){x.open=true});b.appendChild(cl)}})});
  var wv=q(".words[data-voc]",view);if(wv)renderWords(wv);
  var wa=q("#mpwall",view);if(wa)wa.onclick=function(){wv.classList.remove("mp-wclip");wa.remove()};
  qa(".mp-sec,.mp-mini[data-k]",view).forEach(function(b){b.onclick=function(){openStep(id,b.getAttribute("data-k"))}});
  q("#mpgo",view).onclick=function(){openStep(id,nx?nx.key:"test")}}

/* ---------- Esame ---------- */
function vExam(){
  var p=myPlan(),pl=p&&M.plan(C,p,P),ex=pl&&pl.ex,html;
  var ver=UNITS.map(function(u){return info(u.id)}).filter(function(x){return x.pc!=null});
  var avg=ver.length?Math.round(ver.reduce(function(s,x){return s+x.pc},0)/ver.length):null;
  if(!ex){html=head(C.native,S.exam)+'<div class="mp-card"><p class="mp-p"><b>'+h(S.examNone)+'</b> '+h(S.examNoneS)+'</p><a class="mp-cta" href="../../#/rifai/'+C.id+'">'+h(S.chooseExam)+I.arrow+'</a></div>'+(HASEX?examBlock(null):'')}
  else{html=head(S.exam,ex.name);
    if(pl.examDate){var left=M.daysBetween(M.today(),pl.examDate);
      html+='<div class="mp-ehead"><div class="cd"><b>'+Math.max(0,left)+'</b><small>'+h(S.examIn(left))+'</small></div><p><b>'+h(fmt(pl.examDate))+'</b>. '+h(S.ready(fmt(pl.ready,{month:"long",year:"numeric"})))+' '+h(pl.marginW>=0?S.margin(pl.marginW):S.late(-pl.marginW))+'</p></div>'}
    else html+='<div class="mp-ehead"><p>'+h(S.noDate)+' '+h(S.ready(fmt(pl.ready,{month:"long",year:"numeric"})))+'</p></div>';
    if(HASEX)html+=examBlock(ex);else{
    html+='<h2 class="mp-h2">'+h(S.sections)+'</h2><div class="mp-card"><p class="mp-p">'+h(S.sectionsSoon)+'</p><span class="mp-soon">'+h(S.soon)+'</span></div>';
    html+='<div class="mp-acts"><div class="mp-act pri"><b>'+h(S.sim)+'</b><small>'+h(S.simS)+'</small><span class="mp-soon">'+h(S.soon)+'</span></div>'+
      '<div class="mp-act"><b>'+(avg!=null?avg+'%':'—')+'</b><small>'+h(S.mastery)+'</small></div></div>'}}
  if(pl){var stt=M.status(C,p,P);
    html+='<h2 class="mp-h2">'+h(S.planT)+' <span class="mp-pill'+(stt<-2?' late':'')+'">'+h(Math.abs(stt)<=2?S.onTrack:stt>0?S.ahead2(stt):S.behind(-stt))+'</span></h2><div class="mp-card mp-tl">'+
      pl.ms.map(function(m){if(m.practice)return '<div><i></i><span><b>'+h(S.practice)+'</b></span><small>'+h(fmt(m.date,{month:"short",year:"numeric"}))+'</small></div>';
        return '<div class="'+(m.done?'done':'')+'"><i></i><span><b>'+h(m.w.level+" · "+m.w.title.replace(/^[^·]*·\s*/,""))+'</b></span><small>'+(m.done?'✓':h(fmt(m.date,{month:"short",year:"numeric"})))+'</small></div>'}).join("")+
      (pl.examDate?'<div class="exam"><i></i><span><b>'+h(ex.name)+'</b></span><small>'+h(fmt(pl.examDate,{day:"numeric",month:"short"}))+'</small></div>':'')+'</div>'}
  show(html);if(HASEX)bindExam(view)}

/* ---------- Cultura ---------- */
var cultFilter=0;
function vCult(){
  var all=allCult(),rd=cultRead(),nr=all.filter(function(x){return rd[x.key]}).length,dc=dayCult();
  var html=head(S.readCount(nr,all.length),S.cult)+'<p class="mp-lead">'+h(S.cultLead)+'</p>';
  html+=storiesBlock();
  if(dc)html+='<h2 class="mp-h2">'+h(S.dayCult)+'</h2>'+cultCard(dc,true);
  html+='<div class="mp-chips" role="tablist">'+['<button class="mp-chip'+(cultFilter===0?' on':'')+'" data-f="0">'+h(S.all)+'</button>'].concat(WORLDS.map(function(W,wi){return '<button class="mp-chip'+(cultFilter===wi+1?' on':'')+'" data-f="'+(wi+1)+'">'+h(W.level)+'</button>'})).join("")+'</div>';
  html+='<div class="mp-cgrid">'+all.filter(function(x){return !cultFilter||x.u.w===cultFilter}).map(function(x){return cultCard(x,false)}).join("")+'</div>';
  show(html);bindCult(view);
  qa("[data-f]",view).forEach(function(b){b.onclick=function(){cultFilter=+b.getAttribute("data-f");vCult()}})}

/* ---------- Strumenti ---------- */
function vTools(){
  var html=head(C.native,S.tools)+'<div class="mp-tgrid">';
  var rw=reviewWords().length,cols=["red","blue","yellow","green","pink"],i=0;
  if(rw>=4)html+='<button class="mp-tool hc-pink" id="mprev"><span class="g">↻</span><b>'+h(S.dailyRev[0])+'</b><small>'+h(S.dailyRev[1])+'</small></button>';
  Object.keys(S.toolList).forEach(function(k){if(!document.getElementById(k))return;var L=S.toolList[k];
    var g={flash:"⇄",verbi:{it:"essere",zh:"了过",fr:"être",en:"be",es:"ser",de:"sein"}[C.learn]||"行く",kana:"あア",frasi:{zh:"“”",fr:"« »",en:"“ ”",es:"¿ ?",de:"„ “"}[C.learn]||"「」",vocab:"A–Z",tratti:"㇐㇑",caratteri:"亻木"}[k];
    html+='<a class="mp-tool hc-'+cols[i++%cols.length]+'" href="#/leggi/'+k+'"><span class="g"'+(/^(verbi|kana|tratti|caratteri)$/.test(k)?' lang="'+(ZH?"it":LL)+'"':'')+'>'+h(g)+'</span><b>'+h(L[0])+'</b><small>'+h(L[1])+'</small></a>'});
  html+='</div>'+(typeof sceneBlock==="function"?sceneBlock():"");show(html);if(typeof sceneBind==="function")sceneBind(view,vTools);
  var rv=q("#mprev",view);if(rv)rv.onclick=function(){openReview()}}

/* ---------- reading view: a lesson or a tool from the book ---------- */
function vRead(id){var s=document.getElementById(id);if(!s){location.replace("#/oggi");return}
  s.classList.add("mp-target");
  if(typeof renderDrills==="function")renderDrills(s);if(typeof buildVocab==="function"&&s.querySelector("#vocabtbl"))buildVocab();
  var U=UNITS.filter(function(u){return u.id===id})[0],back=U?"#/l/"+id:"#/strumenti";
  var t=U?title(U):((S.toolList[id]||[])[0]||"");
  view.innerHTML='<div class="mp-readbar"><a class="mp-ib" href="'+back+'" aria-label="'+h(S.back)+'">'+I.back+'</a><b>'+h(t)+'</b><button class="mp-ib" id="mpset" aria-label="'+h(S.settings)+'">'+I.gear+'</button></div>';
  window.scrollTo(0,0);setTimeout(function(){var r=s.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top-70)},30)}

/* ---------- bottom sheets close by dragging down (finger or mouse), like the grab bar promises ----------
   The drag starts anywhere when the sheet is scrolled to the top, or on the grab bar/title at any time.
   A short tap on the grab bar also closes. */
function dragClose(el,back,close){var y0=null,dy=0,t0=0,on=false,mouse=false;
  function rm(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}}
  function start(y,target){if(target.closest&&target.closest("select,input,textarea"))return;
    var top=y-el.getBoundingClientRect().top;if(el.scrollTop>0&&top>72)return;y0=y;dy=0;t0=Date.now();on=false}
  function move(y,ev){if(y0==null)return;dy=y-y0;
    if(!on){if(dy<6)return;if(el.scrollTop>0&&y0-el.getBoundingClientRect().top>72){y0=null;return}on=true;el.style.transition="none"}
    if(ev&&ev.cancelable)ev.preventDefault();var d=Math.max(0,dy);el.style.transform="translateY("+d+"px)";back.style.opacity=String(Math.max(.2,1-d/400))}
  function end(){if(y0==null)return;var was=on,v=dy/Math.max(1,Date.now()-t0);y0=null;on=false;if(!was)return;
    var h=el.offsetHeight,go=dy>Math.min(140,h*.3)||(dy>40&&v>.6);
    el.style.transition=rm()?"none":"transform .2s ease";back.style.transition=rm()?"none":"opacity .2s ease";
    if(go){el.style.transform="translateY("+h+"px)";back.style.opacity="0";setTimeout(close,rm()?0:200)}
    else{el.style.transform="";back.style.opacity=""}}
  el.addEventListener("touchstart",function(e){if(e.touches.length===1)start(e.touches[0].clientY,e.target)},{passive:true});
  el.addEventListener("touchmove",function(e){if(e.touches.length===1)move(e.touches[0].clientY,e)},{passive:false});
  el.addEventListener("touchend",end);el.addEventListener("touchcancel",end);
  /* mouse: only from the top of the sheet, so text and controls keep working */
  el.addEventListener("mousedown",function(e){if(e.button!==0)return;if(e.clientY-el.getBoundingClientRect().top>72)return;mouse=true;start(e.clientY,e.target)});
  document.addEventListener("mousemove",function(e){if(mouse)move(e.clientY,e)});
  document.addEventListener("mouseup",function(){if(mouse){mouse=false;var was=on;end();if(was){var k=function(ev){ev.stopPropagation();ev.preventDefault()};document.addEventListener("click",k,{capture:true,once:true});setTimeout(function(){document.removeEventListener("click",k,true)},0)}}})}

/* ---------- settings ---------- */
var shb=document.createElement("div");shb.className="mp-sheetback";shb.hidden=true;
var sh=document.createElement("section");sh.className="mp-sheet";sh.hidden=true;sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
document.body.appendChild(shb);document.body.appendChild(sh);
var readCtl=document.createElement("div");readCtl.className="mp-readctl";
["tbfuri","tbpya","tbro","tbtr","tbslow"].forEach(function(i){var b=document.getElementById(i);if(b)readCtl.appendChild(b)});
function themeNow(){try{return localStorage.getItem("milepost-theme")||"auto"}catch(e){return "auto"}}
function setTheme(t){try{if(t==="auto"){localStorage.removeItem("milepost-theme");localStorage.removeItem(KEY+"-theme")}else{localStorage.setItem("milepost-theme",t);localStorage.setItem(KEY+"-theme",t)}}catch(e){}
  if(t==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",t)}
function closeSettings(){sh.hidden=shb.hidden=true;sh.style.transform=sh.style.transition=shb.style.opacity=""}
shb.onclick=closeSettings;window.addEventListener("hashchange",function(){if(!sh.hidden)closeSettings()});dragClose(sh,shb,closeSettings);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!sh.hidden)closeSettings()});
/* ---------- offline: lessons are saved by the service worker; the audio can be saved here in one go ---------- */
var OFFK=KEY+"-offline",AUDC="milepost-audio-v1",offRun=null;
function offGet(){try{return +localStorage.getItem(OFFK)||0}catch(e){return 0}}
function offSet(n){try{localStorage.setItem(OFFK,String(n))}catch(e){}}
function drawOffline(box){if(!box)return;
  var dv=typeof deviceVoice==="function"&&deviceVoice();
  var html='<p class="mp-p">'+h(S.offPages)+'</p>';
  if(dv){box.innerHTML=html+'<p class="mp-p">'+h(S.offVoice)+'</p>';return}
  if(!("caches" in window)){box.innerHTML=html;return}
  box.innerHTML=html+'<p class="mp-p" id="mpoffs"></p><button class="mp-cta alt" id="mpoffb" hidden></button>';
  var st=q("#mpoffs",box),b=q("#mpoffb",box);
  fetch("audio/index.json").then(function(r){return r.json()}).then(function(ix){
    if(offRun){st.textContent=S.offBusy(offRun.done,ix.n);offRun.ui=function(a){st.textContent=S.offBusy(a,ix.n)};return}
    if(offGet()>=ix.n){st.textContent=S.offDone;return}
    b.hidden=false;b.textContent=S.offBtn(Math.max(1,Math.round(ix.bytes/1048576)));
    b.onclick=function(){b.hidden=true;offDownload(ix,function(a){st.textContent=S.offBusy(a,ix.n)},function(ok){st.textContent=ok?S.offDone:S.offErr;if(!ok){b.hidden=false}})}
  }).catch(function(){})}
function offDownload(ix,prog,fin){var run={done:0,ui:prog};offRun=run;
  caches.open(AUDC).then(function(c){var i=0,bad=0,active=0;
    function next(){if(i>=ix.files.length){if(active===0){offRun=null;if(!bad)offSet(ix.n);fin(!bad)}return}
      var url=new URL("audio/"+ix.files[i++],location.href).href;active++;
      c.match(url).then(function(hit){return hit||fetch(url).then(function(res){if(!res.ok)throw 0;return c.put(url,res)})})
        .catch(function(){bad++}).then(function(){active--;run.done++;if(run.done%10===0||run.done===ix.n)run.ui(run.done);next()})}
    for(var k=0;k<6;k++)next()}).catch(function(){offRun=null;fin(false)})}

/* ---------- voice: only in courses that speak with the device voice (they define voiceList/voiceNow/voiceSet) ---------- */
function drawVoice(box){if(!box)return;var vs=voiceList(),now=voiceNow();
  box.innerHTML='<label class="mp-set"><span>'+h(S.voiceT)+'</span><select id="mpvsel" class="mp-sel">'+
    '<option value="">'+h(S.voiceAuto)+'</option>'+vs.map(function(v){return '<option value="'+h(v.id)+'"'+(v.id===now?' selected':'')+'>'+h(v.name)+'</option>'}).join("")+
    '</select></label>'+(/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent||"")?'<p class="mp-p">'+h(S.voiceTip)+'</p>':'');
  q("#mpvsel",box).onchange=function(){voiceSet(this.value)}}
function openSettings(){var th=themeNow(),hasV=typeof voiceList==="function";
  sh.innerHTML='<button class="grab" aria-label="'+h(S.close)+'"><i></i></button><h2>'+h(S.settings)+'</h2>'+
    (readCtl.children.length?'<div class="mp-lbl" style="margin-top:6px">'+h(S.readingT)+'</div><div id="mprc"></div>':'')+(hasV?'<div class="mp-off" id="mpvoice"></div>':'')+
    '<div class="mp-set"><span>'+h(S.theme)+'</span><div class="mp-seg">'+["auto","light","dark"].map(function(t,i){return '<button data-th="'+t+'" aria-pressed="'+(th===t)+'">'+h(S.themes[i])+'</button>'}).join("")+'</div></div>'+
    (window.MPSYNC&&MPSYNC.enabled?'<div class="mp-lbl" style="margin-top:6px">'+h(MPSYNC.str(UI).ttl)+'</div><div class="mp-off" id="mpacct"></div>':'')+
    (CATALOG.only?'':'<div class="mp-lbl" style="margin-top:6px">'+h(S.offT)+'</div><div class="mp-off" id="mpoff"></div>')+
    '<a class="mp-set mp-a" href="../../#/rifai/'+C.id+'">'+h(S.redoPlan)+' ›</a>'+
    (CATALOG.only?'':'<a class="mp-set mp-a" href="../../#/corso">'+h(S.changeCourse)+' ›</a>')+
    '<button class="mp-set mp-a danger" id="mpreset">'+h(S.reset)+'</button>'+
    '<button class="mp-cta alt" id="mpclose">'+h(S.close)+'</button>';
  var rc=q("#mprc",sh);if(rc)rc.appendChild(readCtl);
  if(q("#mpoff",sh))drawOffline(q("#mpoff",sh));if(window.MPSYNC&&MPSYNC.enabled)MPSYNC.ui(q("#mpacct",sh),{lang:UI});if(hasV){drawVoice(q("#mpvoice",sh));try{speechSynthesis.addEventListener("voiceschanged",function(){if(!sh.hidden)drawVoice(q("#mpvoice",sh))},{once:true})}catch(e){}}
  qa("[data-th]",sh).forEach(function(b){b.onclick=function(){setTheme(b.getAttribute("data-th"));openSettings()}});
  q("#mpclose",sh).onclick=closeSettings;q(".grab",sh).onclick=closeSettings;
  q("#mpreset",sh).onclick=function(){if(!confirm(S.resetQ))return;
    CATALOG.courses.forEach(function(c){M.store.del(M.pathKey(c));M.store.del(c.storageKey);M.store.del(c.storageKey+"-cultread")});M.store.del("milepost-v1");location.href="../../"};
  sh.hidden=shb.hidden=false;try{q("button:not(.grab),a",sh).focus()}catch(e){}}


/* ---------- mock exams in the real format of each exam (only courses that ship EXAMS) ----------
   Every exam file carries its own rules in «scheme»: score groups with maximum and minimum, pass mark, language of the
   paper, how many times each recording plays, labels of parts and options. Files without one (JLPT N5) use the JLPT rules. */
var HASEX=typeof EXAMS!=="undefined"&&EXAMS.length>0,EK=KEY+"-exam";
/* writing and speaking criteria for the Italian interface: the same official criteria, with the traps of each language */
function IGRID(o){var W=["Ho rispettato la consegna: tipo di testo, destinatario e lunghezza richiesta.","Ho trattato tutti i punti chiesti dalla traccia.","Ho aperto e chiuso con le formule adatte (saluti, firma)."],
  O=["Ho parlato per il tempo richiesto, senza lunghe pause.","Ho risposto a tutte le richieste del compito."],
  L={fr:[["Ho collegato le frasi con i connettivi (et, mais, parce que, puis, alors…).","Ho controllato i verbi: tempi, persone, passé composé con être o avoir.","Ho controllato genere, numero, accordi e ortografia."],
         ["Ho scelto bene tra tu e vous.","Nei dialoghi ho fatto almeno una domanda all'altra persona.","Pronuncia chiara: vocali nasali, e finale muta, legami.","Frasi complete, con i verbi coniugati correttamente."]],
     en:[["Ho collegato le frasi con i connettivi (and, but, because, so, then…).","Ho controllato i verbi: tempi (past simple o present perfect), la -s della terza persona, do / does / did.","Ho controllato il soggetto (sempre espresso), l'ordine delle parole e l'ortografia."],
         ["Ho usato formule gentili (please, thank you, could you…?).","Nei dialoghi ho fatto almeno una domanda all'altra persona.","Pronuncia chiara: th, vocali lunghe e corte, nessuna vocale aggiunta in fondo.","Frasi complete, con i verbi coniugati correttamente."]],
     es:[["Ho collegato le frasi con i connettivi (y, pero, porque, luego, por eso…).","Ho controllato i verbi: tempi (indefinido, imperfecto, perfecto), persone, ser o estar.","Ho controllato accordi, accenti scritti, ¿ ¡ e i falsi amici."],
         ["Ho scelto bene tra tú e usted.","Nei dialoghi ho fatto almeno una domanda all'altra persona.","Pronuncia chiara: jota, r e rr, nessuna doppia, vocali pulite.","Frasi complete, con i verbi coniugati correttamente."]],
     de:[["Ho collegato le frasi con i connettivi (und, aber, weil, dann, deshalb…).","Ho controllato i verbi: il verbo al secondo posto, in fondo dopo weil e dass, Perfekt con haben o sein.","Ho controllato articoli e casi (der, die, das; den, dem), le maiuscole dei nomi e l'ortografia."],
         ["Ho scelto bene tra du e Sie.","Nei dialoghi ho fatto almeno una domanda all'altra persona.","Pronuncia chiara: ch, ü, ö, vocali lunghe e corte.","Frasi complete, con il verbo al posto giusto."]]},
  x=L[C.learn]||[["Ho collegato le frasi con i connettivi.","Ho controllato i verbi: tempi e persone.","Ho controllato accordi e ortografia."],["Ho usato il registro giusto (formale o informale).","Nei dialoghi ho fatto almeno una domanda all'altra persona.","Pronuncia chiara.","Frasi complete, con i verbi coniugati correttamente."]];
  return o?O.concat(x[1]):W.concat(x[0])}
/* writing / speaking self-check grids for learners who speak Hindi or Filipino (targets: Italian, English) */
function XGRID(o){var G={
  hi:{W:["मैंने निर्देश का पालन किया: पाठ का प्रकार, किसे लिखना है और माँगी गई लंबाई।","मैंने निर्देश के सभी बिंदुओं पर लिखा।","मैंने सही शब्दों से शुरू और ख़त्म किया (अभिवादन, हस्ताक्षर)।"],
      O:["मैंने माँगे गए समय तक बात की, लंबे रुकावों के बिना।","मैंने काम की सभी माँगों का जवाब दिया।"],
      it:[["मैंने वाक्यों को जोड़ने वाले शब्दों से जोड़ा (e, ma, perché, poi, quindi)।","मैंने क्रियाएँ जाँचीं: काल, पुरुष, passato prossimo में essere या avere।","मैंने लिंग, वचन, आर्टिकल (il, la, i, le) और दोहरे व्यंजन जाँचे।"],
          ["मैंने tu और Lei में सही चुनाव किया।","संवाद में मैंने सामने वाले से कम से कम एक सवाल पूछा।","साफ़ उच्चारण: दोहरे व्यंजन, शब्द के अंत के स्वर साफ़।","पूरे वाक्य, क्रियाओं के सही रूपों के साथ।"]],
      en:[["मैंने वाक्यों को जोड़ने वाले शब्दों से जोड़ा (and, but, because, so, then)।","मैंने क्रियाएँ जाँचीं: काल (past simple या present perfect), तीसरे पुरुष का -s, do / does / did।","मैंने a / an / the, बहुवचन और वर्तनी जाँची।"],
          ["मैंने विनम्र शब्द इस्तेमाल किए (please, thank you, could you…?)।","संवाद में मैंने सामने वाले से कम से कम एक सवाल पूछा।","साफ़ उच्चारण: v और w का फ़र्क़, th, शब्द के अंत की ध्वनियाँ।","पूरे वाक्य, क्रियाओं के सही रूपों के साथ।"]]},
  tl:{W:["Sinunod ko ang panuto: uri ng teksto, padadalhan at hinihinging haba.","Tinalakay ko ang lahat ng puntong hinihingi.","Nagsimula at nagtapos ako sa angkop na pananalita (bati, lagda)."],
      O:["Nagsalita ako sa hinihinging tagal, nang walang mahahabang paghinto.","Sinagot ko ang lahat ng hinihingi ng gawain."],
      it:[["Pinag-ugnay ko ang mga pangungusap gamit ang mga pang-ugnay (e, ma, perché, poi, quindi).","Sinuri ko ang mga pandiwa: panahunan, panauhan, passato prossimo na may essere o avere.","Sinuri ko ang kasarian, bilang, mga artikulo (il, la, i, le) at ang dobleng katinig."],
          ["Tama ang pinili ko sa pagitan ng tu at Lei.","Sa usapan, nagtanong ako kahit isang beses sa kausap.","Malinaw na bigkas: dobleng katinig, e at o na bukas o sarado.","Buong pangungusap, tamang anyo ng pandiwa."]],
      en:[["Pinag-ugnay ko ang mga pangungusap gamit ang mga pang-ugnay (and, but, because, so, then).","Sinuri ko ang mga pandiwa: panahunan (past simple o present perfect), ang -s ng ikatlong panauhan, do / does / did.","Sinuri ko ang a / an / the, he at she, maramihan at baybay."],
          ["Gumamit ako ng magagalang na salita (please, thank you, could you…?).","Sa usapan, nagtanong ako kahit isang beses sa kausap.","Malinaw na bigkas: f at p, v at b, th.","Buong pangungusap, tamang anyo ng pandiwa."]]}}[UI];
  if(!G)return [];var x=G[C.learn]||G.en;return o?G.O.concat(x[1]):G.W.concat(x[0])}
var EXS=ZH?{start:"开始",full:"完整模拟考试",secN:function(n,m){return n+" 个部分 · 限时 "+m+" 分钟"},train:"分部分练习",
  last:function(s,t,d){return "上次："+s+"/"+t+" · "+d},none:"做完第一次模拟考试后，这里会显示你每个部分的准备情况。",
  est:"按现在的水平，你大约能得",weak:function(s){return "最需要加强："+s+"。"},hist:"你的考试记录",
  prev:"上一题",next:"下一题",finishSec:"交卷（本部分）",finishQ:"要交这一部分吗？没有回答的题算错。",
  exitQ:"要退出模拟考试吗？已经回答的内容会丢失。",tr:"翻译",listen:"听",heard:"已听完",again:"再听一遍",replay:"再听",
  plays:function(n){return n===1?"和真实考试一样，每段录音只听一遍。":"和真实考试一样，每段录音听两遍。"},
  playing:"正在播放…",introGo:"开始这一部分",introTime:function(m,n){return m+" 分钟 · "+n+" 道题"},timeUp:"时间到：这一部分已经交卷。",
  result:"结果",passed:"通过（估计）",notYet:"还没通过",min:function(n){return "最低 "+n},review:"查看答案",back:"回到考试",
  all:"全部题目",done:function(n,t){return "已答 "+n+" / "+t},legA:"已答",legT:"未答",qLabel:function(n,a){return "第 "+n+" 题"+(a?"，已答":"")},
  your:"你的答案",right:"正确答案",empty:"没有回答",script:"录音原文",soon:function(n){return n+" 的模拟考试即将推出。先用现有的模拟考试练习。"},
  secRes:function(c,t){return "答对 "+c+" / "+t},practiceT:"另外要练习的：写作和口语",
  gridT:"对照评分表检查",gridN:"这些标准来自官方评分表：勾出你做到的，就知道还要改进什么。",gridS:function(n,m){return "做到 "+n+" / "+m+" 条"},gridW:["完成了题目要求：文体、对象和字数。", "写到了题目要求的每一点。", "开头和结尾用了合适的问候和落款（Ciao / Gentile…，A presto / Cordiali saluti）。", "用连接词把句子连起来（e, ma, perché, poi, quindi）。", "检查了动词：时态、人称，passato prossimo 用 essere 还是 avere。", "检查了冠词、阴阳性、单复数一致和拼写（双辅音）。"],gridO:["说够了要求的时间，没有长时间停顿。", "回答了任务的所有要求。", "正确选择了 tu 和 Lei。", "在对话中至少问了对方一个问题。", "发音清楚：双辅音、r 和 l 分清楚。", "句子完整，动词变位正确。"],gridB1:"表达了自己的看法，并举例说明理由。",
  practiceN:"这两部分由考官评分，这里不计分。先自己写或说，再看参考答案。",model:"参考答案",
  estShort:function(s,t,p){return "估计 "+s+"/"+t+" · 及格 "+p}}
 :UI==="es"?{start:"Empezar",full:"Simulacro completo",secN:function(n,m){return n+(n===1?" sección":" secciones")+" · "+m+" min con tiempo"},train:"Entrena una sección",
   last:function(s,t,d){return "Última vez: "+s+"/"+t+" · "+d},none:"Después del primer simulacro aquí verás tu preparación, sección por sección.",
   est:"Hoy sacarías unos",weak:function(s){return "Te falta sobre todo: "+s+"."},hist:"Tus pruebas",
   prev:"Atrás",next:"Siguiente",finishSec:"Entregar la sección",finishQ:"¿Entregar la sección? Las preguntas sin respuesta cuentan como incorrectas.",
   exitQ:"¿Salir del simulacro? Las respuestas dadas se perderán.",tr:"Traducir",listen:"Escuchar",heard:"Escuchado",again:"Escuchar de nuevo",replay:"Volver a escuchar",
   plays:function(n){return n===1?"Se escucha una sola vez, como en el examen.":"Cada grabación se escucha dos veces, como en el examen."},
   playing:"Escuchando…",introGo:"Empezar la sección",introTime:function(m,n){return m+" minutos · "+n+" preguntas"},timeUp:"Se acabó el tiempo: la sección se ha entregado.",
   result:"Resultado",passed:"Aprobado (estimación)",notYet:"Todavía no aprobado",min:function(n){return "mínimo "+n},review:"Revisar las respuestas",back:"Volver al examen",
   all:"Todas las preguntas",done:function(n,t){return n+" de "+t+" respondidas"},legA:"respondida",legT:"pendiente",qLabel:function(n,a){return "Pregunta "+n+(a?", respondida":"")},
   your:"Tu respuesta",right:"Respuesta correcta",empty:"sin respuesta",script:"Transcripción",soon:function(n){return "El simulacro "+n+" llegará pronto: mientras tanto entrena con el que ya está."},
   secRes:function(c,t){return c+" correctas de "+t},practiceT:"Para entrenar aparte: expresión escrita y oral",
  gridT:"Revisa con la parrilla",gridN:"Criterios tomados de las parrillas oficiales de evaluación: marca los que cumpliste y sabrás qué mejorar.",gridS:function(n,m){return n+" de "+m+" criterios"},gridW:["Cumplí la consigna: tipo de texto, destinatario y extensión pedida.", "Traté todos los puntos de la consigna.", "Empecé y terminé con fórmulas adecuadas (Ciao / Gentile…, A presto / Cordiali saluti).", "Uní las frases con conectores (e, ma, perché, poi, quindi).", "Revisé los verbos: tiempos, personas, passato prossimo con essere o avere.", "Revisé artículos (también con los posesivos: il mio), concordancias, consonantes dobles y falsos amigos."],gridO:["Hablé el tiempo pedido, sin pausas largas.", "Respondí a todo lo que pedía la tarea.", "Elegí bien entre tu y Lei.", "En los diálogos hice al menos una pregunta.", "Pronunciación clara: consonantes dobles, vocales abiertas y cerradas.", "Frases completas y verbos bien conjugados (cuidado con stare + gerundio)."],gridB1:"Di mi opinión y la justifiqué con ejemplos.",
   practiceN:"Estas pruebas las evalúa un examinador, aquí no tienen puntuación. Intenta escribir o hablar y luego mira el ejemplo.",model:"Ejemplo de respuesta",
   estShort:function(s,t,p){return "Estimación: "+s+"/"+t+" · aprobado "+p}}
 :UI==="hi"?{start:"शुरू करें",full:"पूरी अभ्यास परीक्षा",secN:function(n,m){return n+" हिस्से · समय के साथ "+m+" मिनट"},train:"एक हिस्से का अभ्यास करें",
   last:function(s,t,d){return "पिछली बार: "+s+"/"+t+" · "+d},none:"पहली अभ्यास परीक्षा के बाद यहाँ हर हिस्से की आपकी तैयारी दिखेगी।",
   est:"आज आपको लगभग इतने अंक मिलते:",weak:function(s){return "सबसे ज़्यादा सुधार चाहिए: "+s+"।"},hist:"आपकी परीक्षाएँ",
   prev:"पीछे",next:"आगे",finishSec:"हिस्सा जमा करें",finishQ:"हिस्सा जमा करें? बिना जवाब वाले सवाल ग़लत गिने जाएँगे।",
   exitQ:"अभ्यास परीक्षा से बाहर निकलें? दिए गए जवाब खो जाएँगे।",tr:"अनुवाद",listen:"सुनें",heard:"सुन लिया",again:"फिर से सुनें",replay:"दोबारा सुनें",
   plays:function(n){return n===1?"असली परीक्षा की तरह, यह सिर्फ़ एक बार सुनाई देगा।":"असली परीक्षा की तरह, हर रिकॉर्डिंग दो बार सुनाई देगी।"},
   playing:"चल रहा है…",introGo:"हिस्सा शुरू करें",introTime:function(m,n){return m+" मिनट · "+n+" सवाल"},timeUp:"समय ख़त्म: हिस्सा जमा कर दिया गया।",
   result:"नतीजा",passed:"पास (अनुमान)",notYet:"अभी पास नहीं",min:function(n){return "कम से कम "+n},review:"जवाब देखें",back:"परीक्षा पर लौटें",
   all:"सभी सवाल",done:function(n,t){return t+" में से "+n+" के जवाब दिए"},legA:"जवाब दिया",legT:"बाक़ी",qLabel:function(n,a){return "सवाल "+n+(a?", जवाब दिया":"")},
   your:"आपका जवाब",right:"सही जवाब",empty:"कोई जवाब नहीं",script:"लिखित पाठ",soon:function(n){return "अभ्यास परीक्षा "+n+" जल्द आएगी: तब तक जो उपलब्ध है उससे अभ्यास करें।"},
   secRes:function(c,t){return t+" में से "+c+" सही"},practiceT:"अलग से अभ्यास के लिए: लिखना और बोलना",
  gridT:"सूची से जाँचें",gridN:"मानदंड आधिकारिक मूल्यांकन सूचियों से लिए गए हैं: जो आपने पूरे किए उन पर निशान लगाएँ, और आप जानेंगे कि क्या सुधारना है।",gridS:function(n,m){return m+" में से "+n+" मानदंड"},gridW:XGRID(0),gridO:XGRID(1),gridB1:"मैंने अपनी राय दी और उसे उदाहरणों से समझाया।",
   practiceN:"इन हिस्सों को परीक्षक जाँचते हैं, यहाँ इनके अंक नहीं हैं। लिखने या बोलने की कोशिश करें, फिर उदाहरण देखें।",model:"उदाहरण जवाब",
   estShort:function(s,t,p){return "अनुमान: "+s+"/"+t+" · पास "+p}}
 :UI==="tl"?{start:"Magsimula",full:"Buong simulasyon",secN:function(n,m){return n+" bahagi · "+m+" min na may oras"},train:"Magsanay sa isang bahagi",
   last:function(s,t,d){return "Huling beses: "+s+"/"+t+" · "+d},none:"Pagkatapos ng unang simulasyon, makikita mo rito ang paghahanda mo sa bawat bahagi.",
   est:"Kung ngayon, makakakuha ka ng mga",weak:function(s){return "Pinakakailangan mong palakasin: "+s+"."},hist:"Ang mga pagsusulit mo",
   prev:"Bumalik",next:"Susunod",finishSec:"Ipasa ang bahagi",finishQ:"Ipasa ang bahagi? Ituturing na mali ang mga tanong na walang sagot.",
   exitQ:"Lumabas sa simulasyon? Mawawala ang mga naibigay na sagot.",tr:"Isalin",listen:"Makinig",heard:"Napakinggan na",again:"Makinig muli",replay:"Pakinggan muli",
   plays:function(n){return n===1?"Isang beses lang ito maririnig, gaya sa tunay na pagsusulit.":"Dalawang beses maririnig ang bawat recording, gaya sa tunay na pagsusulit."},
   playing:"Nagpe-play…",introGo:"Simulan ang bahagi",introTime:function(m,n){return m+" minuto · "+n+" tanong"},timeUp:"Ubos na ang oras: naipasa na ang bahagi.",
   result:"Resulta",passed:"Pasado (tantiya)",notYet:"Hindi pa pasado",min:function(n){return "pinakamababa "+n},review:"Suriin ang mga sagot",back:"Bumalik sa pagsusulit",
   all:"Lahat ng tanong",done:function(n,t){return n+" sa "+t+" ang nasagot"},legA:"nasagot",legT:"wala pang sagot",qLabel:function(n,a){return "Tanong "+n+(a?", nasagot":"")},
   your:"Sagot mo",right:"Tamang sagot",empty:"walang sagot",script:"Transkripsiyon",soon:function(n){return "Malapit nang dumating ang simulasyon "+n+": habang hinihintay, magsanay sa mayroon na."},
   secRes:function(c,t){return c+" tama sa "+t},practiceT:"Para sa hiwalay na pagsasanay: pagsulat at pagsasalita",
  gridT:"Suriin gamit ang listahan",gridN:"Hango sa mga opisyal na listahan ng pagmamarka ang mga pamantayan: markahan ang mga nagawa mo at malalaman mo kung ano pa ang dapat pagbutihin.",gridS:function(n,m){return n+" sa "+m+" pamantayan"},gridW:XGRID(0),gridO:XGRID(1),gridB1:"Nagbigay ako ng opinyon at ipinaliwanag ko ito gamit ang mga halimbawa.",
   practiceN:"Mga tagasuri ang nagmamarka sa mga bahaging ito, kaya walang puntos dito. Subukang sumulat o magsalita, saka tingnan ang halimbawa.",model:"Halimbawang sagot",
   estShort:function(s,t,p){return "Tantiya: "+s+"/"+t+" · pasado sa "+p}}
 :{start:"Inizia",full:"Simulazione completa",secN:function(n,m){return n+(n===1?" sezione":" sezioni")+" · "+m+" min a tempo"},train:"Allenati su una sezione",
  last:function(s,t,d){return "Ultima volta: "+s+"/"+t+" · "+d},none:"Dopo la prima simulazione qui vedi la tua preparazione, sezione per sezione.",
  est:"Oggi prenderesti circa",weak:function(s){return "Ti manca soprattutto: "+s+"."},hist:"Le tue prove",
  prev:"Indietro",next:"Avanti",finishSec:"Consegna la sezione",finishQ:"Consegnare la sezione? Le domande senza risposta contano come sbagliate.",
  exitQ:"Uscire dalla simulazione? Le risposte date andranno perse.",tr:"Traduci",listen:"Ascolta",heard:"Ascoltato",again:"Ascolta di nuovo",replay:"Riascolta",
  plays:function(n){return n===1?"Si ascolta una volta sola, come all'esame.":"Ogni registrazione si ascolta due volte, come all'esame."},
  playing:"In ascolto…",introGo:"Inizia la sezione",introTime:function(m,n){return m+" minuti · "+n+" domande"},timeUp:"Tempo scaduto: la sezione è stata consegnata.",
  result:"Risultato",passed:"Superato (stima)",notYet:"Non ancora superato",min:function(n){return "minimo "+n},review:"Rivedi le risposte",back:"Torna all'esame",
  all:"Tutte le domande",done:function(n,t){return n+" di "+t+" con risposta"},legA:"con risposta",legT:"da fare",qLabel:function(n,a){return "Domanda "+n+(a?", con risposta":"")},
  your:"La tua risposta",right:"Risposta giusta",empty:"nessuna risposta",script:"Trascrizione",soon:function(n){return "La simulazione "+n+" è in arrivo: intanto allenati con quella che c'è già."},
  secRes:function(c,t){return c+" giuste su "+t},practiceT:"Da allenare a parte: scritto e orale",
  gridT:"Rileggi con la griglia",gridN:"Criteri ripresi dalle griglie ufficiali di valutazione: spunta quelli che hai rispettato, così sai che cosa migliorare.",gridS:function(n,m){return n+" su "+m+" criteri"},gridW:IGRID(0),gridO:IGRID(1),gridB1:"Ho espresso la mia opinione e l'ho motivata con esempi.",
  practiceN:"Queste prove le valuta un esaminatore, qui non hanno punteggio. Prova a scrivere o a parlare, poi guarda l'esempio.",model:"Esempio di risposta",
  estShort:function(s,t,p){return "Stima: "+s+"/"+t+" · soglia "+p}};
/* JLPT pass marks out of 180 (sectional minimums 38/120 and 19/60 for N4 and N5) */
var JPASS={n5:80,n4:90};
function SCH(e){if(e&&e.scheme)return e.scheme;var jp=JPASS[e&&e.exam]||80;
  return {name:"JLPT "+String(e&&e.exam||"").toUpperCase(),total:180,pass:jp,lang:"ja",plays:1,part:"もんだい",
    groups:[{id:"lang",label:"Vocabolario, grammatica e lettura",max:120,min:38},{id:"listen",label:"Ascolto",max:60,min:19}],
    skills:{vocab:["Vocabolario e kanji","文字・語彙"],grammar:["Grammatica","文法"],reading:["Lettura","読解"],listening:["Ascolto","聴解"]},
    passText:"Soglia per superare: "+jp+"/180, con almeno 38/120 in vocabolario, grammatica e lettura e 19/60 nell'ascolto.",
    notOfficial:"Simulazione nel formato del JLPT, non un test ufficiale: il punteggio è una stima.",
    note:"Come all'esame: niente furigana, niente traduzioni sulle parole."}}
var SKC=["green","blue","yellow","red","pink"];
function skL(e,k){var s=SCH(e).skills||{};return s[k]||[k,""]}
function skColor(e,k){var ks=Object.keys(SCH(e).skills||{});return SKC[Math.max(0,ks.indexOf(k))%SKC.length]}
function isListen(sec){return !!(sec&&(sec.listen||sec.score==="listen"))}
function exStore(){var d=M.store.get(EK)||{};d.att=d.att||[];return d}
function exById(id){return EXAMS.filter(function(e){return e.id===id})[0]}
function flat(ex,secIds){var out=[];ex.sections.forEach(function(s,si){if(secIds.indexOf(s.id)<0)return;s.parts.forEach(function(p,pi){p.items.forEach(function(it,ii){out.push({s:si,p:pi,i:ii})})})});return out}
/* an item is answered by choosing an option (it.a = index) or, in the open-cloze and gap-fill parts, by writing (it.ans = accepted answers) */
function xnorm(t){return String(t).toLowerCase().replace(/[’]/g,"'").replace(/[.,!?;:]+$/,"").replace(/\s+/g," ").trim()}
function xok(it,mine){if(it.ans)return typeof mine==="string"&&it.ans.some(function(x){return xnorm(x)===xnorm(mine)});return mine===it.a}
function itemOf(ex,f){var s=ex.sections[f.s],p=s.parts[f.p];return {sec:s,part:p,it:p.items[f.i]}}
/* score of one attempt: right answers per skill and per score group, each group scaled to its maximum */
function score(att){var ex=exById(att.id),r={sk:{},g:{},total:null,pass:false};if(!ex)return r;var sc=SCH(ex);
  att.f.forEach(function(f,k){var o=itemOf(ex,f),ok=xok(o.it,att.a[k]),sk=o.part.skill,g=o.sec.score;
    r.sk[sk]=r.sk[sk]||[0,0];r.sk[sk][1]++;if(ok)r.sk[sk][0]++;r.g[g]=r.g[g]||[0,0];r.g[g][1]++;if(ok)r.g[g][0]++});
  var all=true,pass=true,tot=0;sc.groups.forEach(function(G){var v=r.g[G.id];if(!v){all=false;return}v[2]=Math.round(v[0]/v[1]*G.max);tot+=v[2];if(G.min!=null&&v[2]<G.min)pass=false});
  if(all){r.total=tot;r.pass=pass&&tot>=sc.pass}return r}
/* the latest result for each skill of this exam, and the estimate built from it */
function readiness(ex){var d=exStore(),sk={},sc=SCH(ex),gs={},g={},tot=0,all=true,pass=true;
  d.att.forEach(function(a){var e2=exById(a.id);if(!e2||e2.exam!==ex.exam)return;var r=score(a);Object.keys(r.sk).forEach(function(k){sk[k]=r.sk[k]})});
  ex.sections.forEach(function(s){s.parts.forEach(function(p){(gs[s.score]=gs[s.score]||{})[p.skill]=1})});
  sc.groups.forEach(function(G){var ks=Object.keys(gs[G.id]||{}),c=0,t=0,ok=ks.length>0;ks.forEach(function(k){if(!sk[k])ok=false;else{c+=sk[k][0];t+=sk[k][1]}});
    if(ok){g[G.id]=Math.round(c/t*G.max);tot+=g[G.id];if(G.min!=null&&g[G.id]<G.min)pass=false}else all=false});
  var weak=null,wp=1;Object.keys(sk).forEach(function(k){var p=sk[k][0]/sk[k][1];if(p<wp){wp=p;weak=k}});
  return {sk:sk,g:g,total:all?tot:null,pass:all&&pass&&tot>=sc.pass,weak:weak}}
/* the exam that matches the learner's plan, or the first one */
function curExam(planEx){var m=planEx?EXAMS.filter(function(e){return e.exam===planEx.id}):[];return m[0]||EXAMS[0]}
function pbar(pc,color,minPc){return '<div class="mp-bar"><b style="width:'+Math.round(pc*100)+'%;background:var(--'+color+')"></b>'+(minPc!=null?'<em style="left:'+(minPc*100).toFixed(1)+'%"></em>':'')+'</div>'}
function examBlock(planEx){var d=exStore(),ex=curExam(planEx),sc=SCH(ex),rd=readiness(ex),html="",TL=sc.lang||LL;
  if(planEx&&!EXAMS.some(function(e){return e.exam===planEx.id}))html+='<div class="mp-hint">'+h(EXS.soon(planEx.name))+'</div>';
  if(rd.total!=null)html+='<div class="mp-card mp-gauge"><div class="mp-lbl">'+h(EXS.est)+'</div><div class="mp-score"><b class="'+(rd.pass?'ok':'no')+'">'+rd.total+'</b><small> / '+sc.total+'</small></div>'+
    pbar(rd.total/sc.total,"red",sc.pass/sc.total)+'<p class="mp-p">'+h(sc.passText)+'</p>'+(rd.weak?'<p class="mp-p"><b>'+h(EXS.weak(skL(ex,rd.weak)[0]))+'</b></p>':'')+'</div>';
  html+='<h2 class="mp-h2">'+h(S.sections)+'</h2><div class="mp-card mp-skills">';
  if(Object.keys(rd.sk).length)html+=Object.keys(sc.skills).map(function(k){var v=rd.sk[k],L=skL(ex,k);
    return '<div class="sk"><div class="t"><span>'+h(L[0])+'<i lang="'+TL+'">'+h(L[1])+'</i></span><span>'+(v?Math.round(v[0]/v[1]*100)+'%':'—')+'</span></div>'+pbar(v?v[0]/v[1]:0,skColor(ex,k))+'</div>'}).join("");
  else html+='<p class="mp-p">'+h(EXS.none)+'</p>';
  html+='</div><h2 class="mp-h2">'+h(EXS.full)+'</h2>';
  EXAMS.forEach(function(e){var s2=SCH(e),mins=e.sections.reduce(function(s,x){return s+x.min},0),last=d.att.filter(function(a){return a.id===e.id&&a.mode==="full"}).pop(),r=last&&score(last);
    html+='<div class="mp-card mp-exc"><div><b>'+h(e.title)+' · '+h(s2.name)+'</b><small>'+h(EXS.secN(e.sections.length,mins))+'</small>'+(r&&r.total!=null?'<small>'+h(EXS.last(r.total,s2.total,fmt(new Date(last.d),{day:"numeric",month:"short"})))+'</small>':'')+'</div>'+
      '<button class="mp-cta" data-sim="'+e.id+'">'+h(EXS.start)+I.arrow+'</button></div>'});
  html+='<h2 class="mp-h2">'+h(EXS.train)+'</h2><div class="mp-trains">'+ex.sections.map(function(s){return '<button class="mp-train" data-sim="'+ex.id+'" data-sec="'+s.id+'"><b lang="'+TL+'">'+h(s.jp)+'</b><small>'+h(s.it)+' · '+s.min+' min</small></button>'}).join("")+'</div>';
  if(ex.practice&&ex.practice.length)html+='<h2 class="mp-h2">'+h(EXS.practiceT)+'</h2><p class="mp-lead mp-lead0">'+h(EXS.practiceN)+'</p>'+ex.practice.map(function(t,pi){
    return '<div class="mp-card mp-prac"><div class="mp-k">'+h(t.kind)+' · '+h(t.time||"")+'</div><p class="mp-p" lang="'+TL+'"><b>'+h(t.task)+'</b></p>'+(t.tr?'<p class="mp-p mp-tr">'+h(t.tr)+'</p>':'')+
      '<details class="mp-gl"><summary>'+h(EXS.model)+'</summary><p class="mp-p" lang="'+TL+'" style="padding:0 16px 14px">'+h(t.model)+'</p></details>'+gridHTML(ex,t,pi)+'</div>'}).join("");
  if(d.att.length)html+='<h2 class="mp-h2">'+h(EXS.hist)+'</h2><div class="mp-card mp-hist">'+d.att.map(function(a,k){var r=score(a),e=exById(a.id);if(!e)return "";var s2=SCH(e);
    var lbl=a.mode==="full"?e.title+" · "+s2.name:(e.sections.filter(function(s){return s.id===a.mode})[0]||{}).it;
    var tc=0,tt=0;Object.keys(r.g).forEach(function(k){tc+=r.g[k][0];tt+=r.g[k][1]});
    return '<a href="#/simres/'+k+'"><span>'+h(lbl)+'</span><small>'+h(fmt(new Date(a.d),{day:"numeric",month:"short"}))+'</small><b>'+(r.total!=null?r.total+'/'+s2.total:h(EXS.secRes(tc,tt)))+'</b></a>'}).reverse().join("")+'</div>';
  html+='<p class="mp-note">'+h(sc.notOfficial)+'</p>';
  return html}
/* self-assessment for writing and speaking: criteria from the official marking grids, ticked by the learner */
var GK=KEY+"-exgrid";function gridGet(){try{return JSON.parse(localStorage.getItem(GK)||"{}")}catch(e){return {}}}
function gridHTML(ex,t,pi){if(!EXS.gridW)return "";var oral=/oral|speak|sprech/i.test(t.kind||""),L=(oral?EXS.gridO:EXS.gridW).slice();if(/B1/.test(SCH(ex).name||""))L.push(EXS.gridB1);
  var id=ex.id+"-"+pi,st=gridGet()[id]||[],n=L.filter(function(x,i){return st[i]}).length;
  return '<details class="mp-gl mp-grid" data-grid="'+h(id)+'"><summary>'+h(EXS.gridT)+' · <span class="mp-gn">'+h(EXS.gridS(n,L.length))+'</span></summary><p class="mp-gnote">'+h(EXS.gridN)+'</p>'+
    L.map(function(c,i){return '<label><input type="checkbox" data-i="'+i+'"'+(st[i]?' checked':'')+'><span>'+h(c)+'</span></label>'}).join("")+'</details>'}
function bindExam(root){qa("[data-sim]",root).forEach(function(b){b.onclick=function(){startExam(b.getAttribute("data-sim"),b.getAttribute("data-sec"))}});
  qa(".mp-grid",root).forEach(function(g){var id=g.getAttribute("data-grid"),bs=qa("input",g);bs.forEach(function(b){b.onchange=function(){var all=gridGet(),st=all[id]||[];st[+b.getAttribute("data-i")]=b.checked?1:0;all[id]=st;
    try{localStorage.setItem(GK,JSON.stringify(all))}catch(e){}q(".mp-gn",g).textContent=EXS.gridS(bs.filter(function(x){return x.checked}).length,bs.length)}})})}

/* ---------- the exam itself: full screen, timer per section ---------- */
var XR=null,xel=document.createElement("div");xel.id="mpexam";xel.hidden=true;document.body.appendChild(xel);
var xau=null;function xstop(){if(xau){try{xau.pause()}catch(e){}xau=null}}
function startExam(id,secId){var ex=exById(id);if(!ex)return;
  var secs=secId?[secId]:ex.sections.map(function(s){return s.id});
  XR={ex:ex,mode:secId||"full",secs:secs,si:0,f:flat(ex,secs),a:[],pos:0,played:{},left:0,timer:null};
  document.documentElement.classList.add("mp-exam");xel.hidden=false;window.scrollTo(0,0);xIntro()}
function curSec(){return XR.ex.sections.filter(function(s){return s.id===XR.secs[XR.si]})[0]}
function secRange(){var sIdx=XR.ex.sections.indexOf(curSec()),a=-1,b=-1;XR.f.forEach(function(f,k){if(f.s===sIdx){if(a<0)a=k;b=k}});return [a,b]}
function xIntro(){var s=curSec(),r=secRange(),n=r[1]-r[0]+1,sc=SCH(XR.ex);xstop();clearInterval(XR.timer);
  xel.innerHTML='<div class="xi"><button class="mp-ib xexit" aria-label="'+h(S.close)+'">'+icon('<path d="M6 6l12 12M18 6L6 18"/>')+'</button>'+
    '<div class="mp-k">'+h(XR.ex.title+" · "+sc.name)+(XR.mode==="full"?' · '+(XR.si+1)+'/'+XR.secs.length:'')+'</div><h1 lang="'+(sc.lang||LL)+'">'+h(s.jp)+'</h1><p class="xit">'+h(s.it)+'</p>'+
    '<div class="mp-card"><p class="mp-p"><b>'+h(EXS.introTime(s.min,n))+'</b></p><p class="mp-p">'+h(s.note||(isListen(s)?EXS.plays(sc.plays||1):sc.note||""))+'</p></div>'+
    '<button class="mp-cta" id="xgo">'+h(EXS.introGo)+I.arrow+'</button><p class="mp-note">'+h(sc.notOfficial)+'</p></div>';
  q(".xexit",xel).onclick=xExit;
  q("#xgo",xel).onclick=function(){XR.pos=r[0];XR.left=s.min*60;XR.timer=setInterval(tick,1000);xQ()}}
function tick(){XR.left--;var t=q(".xt",xel);if(t){t.textContent=mmss(XR.left);t.classList.toggle("low",XR.left<=120)}if(XR.left<=0){clearInterval(XR.timer);alert(EXS.timeUp);xEndSec()}}
function mmss(s){s=Math.max(0,s);return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function ul(t){return h(t).replace(/\{([^}]*)\}/g,'<u>$1</u>').replace(/★/g,'<b class="star">★</b>').replace(/\n/g,"<br>")}
/* text of the paper: Chinese with pinyin above (as on the HSK 1–2 papers), the others as written */
function xtx(t,sc){return (sc.lang==="zh-CN"&&typeof jpHTML==="function")?jpHTML(String(t),true):ul(t)}
function xpic(id,cls){return '<svg class="'+(cls||"xpic")+'" viewBox="0 0 64 64" aria-hidden="true"><use href="#'+h(id)+'"/></svg>'}
function optLab(sc,k,p){var L=p&&p.opts!=null?p.opts:(sc.opts||"1234");return L===""?"":(L.charAt(k)||String(k+1))}
function xQ(){var r=secRange(),f=XR.f[XR.pos],o=itemOf(XR.ex,f),s=o.sec,p=o.part,it=o.it,num=XR.pos-r[0]+1,tot=r[1]-r[0]+1,isL=isListen(s),sc=SCH(XR.ex),TL=sc.lang||LL;
  var first=f.i===0;xstop();
  var nums='',ans=0;for(var k=r[0];k<=r[1];k++){if(XR.a[k]!=null)ans++;nums+=xnBtn(k,r)}
  var html='<div class="xtop"><button class="mp-ib xexit" aria-label="'+h(S.close)+'">'+icon('<path d="M6 6l12 12M18 6L6 18"/>')+'</button><span class="xsec" lang="'+TL+'">'+h(s.jp)+'</span><span class="xt">'+mmss(XR.left)+'</span></div>'+
    '<div class="xnav"><div class="xnums">'+nums+'</div><button class="xall" aria-label="'+h(EXS.all)+'">'+icon('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>')+'<small>'+ans+'/'+tot+'</small></button></div><div class="xbody">'+
    '<div class="xinst"><b lang="'+TL+'">'+h(p.label||((sc.part||"")+p.n))+'</b><p lang="'+TL+'">'+h(p.inst)+'</p><button class="xtr">'+h(EXS.tr)+'</button><p class="xitr" hidden>'+h(p.itInst)+'</p></div>';
  if(p.text)html+='<div class="xtext" lang="'+TL+'">'+xtx(p.text,sc)+'</div>';
  if(p.pics)html+='<div class="xpics">'+p.pics.map(function(id,k){return '<span>'+xpic(id)+'<b>'+optLab(sc,k)+'</b></span>'}).join("")+'</div>';
  if(it.text)html+='<div class="xtext" lang="'+TL+'">'+xtx(it.text,sc)+'</div>';
  if(it.img)html+='<div class="xpicq">'+xpic(it.img,"xpic big")+'</div>';
  if(it.scene)html+='<div class="xscene"><span class="arr">➡</span><div><p lang="'+TL+'">'+h(it.scene)+'</p><small>'+h(it.sceneIt)+'</small></div></div>';
  if(isL){var name=XR.ex.id+"-"+p.n+"-"+(f.i+1),plays=p.plays||sc.plays||1,pl=XR.played[XR.pos]||0,can=XR.mode!=="full"||pl<plays;
    html+='<div class="xaud"><button class="mp-cta" id="xplay"'+(can?'':' disabled')+'>'+(pl?h(can?(XR.mode!=="full"?EXS.replay:EXS.again):EXS.heard):"▶ "+h(EXS.listen))+'</button><small>'+h(EXS.plays(plays))+'</small></div>'}
  html+='<div class="xq"><span class="xqn">'+(isL?(f.i+1):num)+'</span><div lang="'+TL+'">'+(it.q?xtx(it.q,sc):'')+'</div></div>'+(it.ans?'<div class="xopts"><input class="xin" type="text" lang="'+TL+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="'+h(EXS.your)+'" value="'+h(XR.a[XR.pos]||"")+'"></div>':'<div class="xopts'+(it.oi?' xoimg':'')+'">'+(it.oi||it.o).map(function(t,k){
    var inner=it.oi?xpic(t):(isL&&it.say?'':xtx(t,sc));
    return '<button class="xo'+(XR.a[XR.pos]===k?' sel':'')+'" data-o="'+k+'">'+(optLab(sc,k,p)?'<span class="n">'+h(optLab(sc,k,p))+'</span>':'')+'<span lang="'+TL+'">'+inner+'</span></button>'}).join("")+'</div>')+'</div>'+
    '<div class="xfoot"><button class="mp-cta alt" id="xprev"'+(XR.pos===r[0]?' disabled':'')+'>'+h(EXS.prev)+'</button>'+
    (XR.pos===r[1]?'<button class="mp-cta" id="xend">'+h(EXS.finishSec)+'</button>':'<button class="mp-cta" id="xnext">'+h(EXS.next)+I.arrow+'</button>')+'</div>';
  var prevX=XR.navX||0;xel.innerHTML=html;q(".xbody",xel).scrollTop=0;window.scrollTo(0,0);
  xNav(prevX);q(".xall",xel).onclick=xGrid;
  q(".xexit",xel).onclick=xExit;
  q(".xtr",xel).onclick=function(){var x=q(".xitr",xel);x.hidden=!x.hidden};
  qa(".xnums .xn",xel).forEach(function(b){b.onclick=function(){XR.pos=+b.getAttribute("data-k");xQ()}});
  qa(".xo",xel).forEach(function(b){b.onclick=function(){XR.a[XR.pos]=+b.getAttribute("data-o");qa(".xo",xel).forEach(function(x){x.classList.toggle("sel",x===b)});var nb=q('.xn[data-k="'+XR.pos+'"]',xel);if(nb)nb.classList.add("ans");xCount()}});
  var xin=q(".xin",xel);if(xin)xin.oninput=function(){var v=xin.value.trim();XR.a[XR.pos]=v?v:null;var nb=q('.xn[data-k="'+XR.pos+'"]',xel);if(nb)nb.classList.toggle("ans",!!v);xCount()};
  var pv=q("#xprev",xel);if(pv)pv.onclick=function(){XR.pos--;xQ()};
  var nx=q("#xnext",xel);if(nx)nx.onclick=function(){XR.pos++;xQ()};
  var en=q("#xend",xel);if(en)en.onclick=function(){if(XR.f.slice(r[0],r[1]+1).some(function(_,k){return XR.a[r[0]+k]==null})&&!confirm(EXS.finishQ))return;xEndSec()};
  var bp=q("#xplay",xel);if(bp){var play=function(){xstop();xau=new Audio("audio/exam/"+name+".mp3");bp.disabled=true;bp.textContent=EXS.playing;
      xau.onended=function(){var n2=(XR.played[XR.pos]||0)+1,more=XR.mode!=="full"||n2<plays;XR.played[XR.pos]=n2;bp.textContent=more?(XR.mode!=="full"?EXS.replay:EXS.again):EXS.heard;bp.disabled=!more};
      xau.onerror=function(){bp.disabled=false;bp.textContent="▶ "+EXS.listen};var pr=xau.play();if(pr&&pr.catch)pr.catch(function(){bp.disabled=false;bp.textContent="▶ "+EXS.listen})};
    bp.onclick=play;if(!XR.played[XR.pos]&&!XR.played["a"+XR.pos]){XR.played["a"+XR.pos]=1;setTimeout(play,400)}}}
/* question numbers: answered ones are filled and carry a dot (not colour alone); a gap separates each もんだい */
function xnBtn(k,r){var f=XR.f[k],g=k>r[0]&&XR.f[k-1].p!==f.p,a=XR.a[k]!=null;
  return '<button class="xn'+(k===XR.pos?' on':'')+(a?' ans':'')+(g?' g':'')+'" data-k="'+k+'" aria-label="'+h(EXS.qLabel(k-r[0]+1,a))+'"'+(k===XR.pos?' aria-current="step"':'')+'>'+(k-r[0]+1)+'</button>'}
function xCount(){var r=secRange(),n=0;for(var k=r[0];k<=r[1];k++)if(XR.a[k]!=null)n++;var c=q(".xall small",xel);if(c)c.textContent=n+"/"+(r[1]-r[0]+1);return n}
/* the strip scrolls with finger, mouse wheel or trackpad, and keeps the current question in view */
function xNav(prevX){var st=q(".xnums",xel),cur=q(".xnums .on",xel);if(!st)return;st.scrollLeft=prevX;
  if(cur){var want=cur.offsetLeft-(st.clientWidth-cur.offsetWidth)/2,rm=false;try{rm=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
    if(cur.offsetLeft<st.scrollLeft||cur.offsetLeft+cur.offsetWidth>st.scrollLeft+st.clientWidth||Math.abs(st.scrollLeft-want)>st.clientWidth/3){try{st.scrollTo({left:want,behavior:rm?"auto":"smooth"})}catch(e){st.scrollLeft=want}}}
  st.addEventListener("scroll",function(){if(XR)XR.navX=st.scrollLeft},{passive:true});
  st.addEventListener("wheel",function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&st.scrollWidth>st.clientWidth){st.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
  XR.navX=st.scrollLeft}
/* all questions at a glance, grouped by もんだい: one tap to jump anywhere */
function xGrid(){var r=secRange(),n=xCount(),tot=r[1]-r[0]+1,s=curSec(),groups=[],last=-1;
  for(var k=r[0];k<=r[1];k++){var f=XR.f[k];if(f.p!==last){groups.push({p:s.parts[f.p],ks:[]});last=f.p}groups[groups.length-1].ks.push(k)}
  var g=document.createElement("div");g.className="xgrid";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-label",EXS.all);
  g.innerHTML='<div class="xgin"><div class="xgh"><div><b>'+h(EXS.all)+'</b><small>'+h(EXS.done(n,tot))+'</small></div><button class="mp-ib xgx" aria-label="'+h(S.close)+'">'+icon('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></div>'+
    '<p class="xleg"><span class="xn ans" aria-hidden="true"></span>'+h(EXS.legA)+'<span class="xn" aria-hidden="true"></span>'+h(EXS.legT)+'</p>'+
    groups.map(function(G){return '<div class="xgg"><b lang="'+(SCH(XR.ex).lang||LL)+'">'+h(G.p.label||((SCH(XR.ex).part||"")+G.p.n))+'</b><div class="xgc">'+G.ks.map(function(k){return xnBtn(k,r).replace(' g"','"')}).join("")+'</div></div>'}).join("")+'</div>';
  xel.appendChild(g);
  function shut(){document.removeEventListener("keydown",esc,true);g.remove();var b=q(".xall",xel);if(b)try{b.focus()}catch(e){}}
  function esc(e){if(e.key==="Escape"){e.stopPropagation();shut()}}
  document.addEventListener("keydown",esc,true);
  g.addEventListener("click",function(e){if(e.target===g)shut()});q(".xgx",g).onclick=shut;
  qa(".xn[data-k]",g).forEach(function(b){b.onclick=function(){XR.pos=+b.getAttribute("data-k");g.remove();document.removeEventListener("keydown",esc,true);xQ()}});
  var cur=q(".xn.on",g);try{(cur||q(".xgx",g)).focus({preventScroll:true});if(cur)cur.scrollIntoView({block:"center"})}catch(e){}}
/* keyboard on a computer: arrows move between questions, 1–4 choose an answer */
document.addEventListener("keydown",function(e){if(!XR||xel.hidden||q(".xgrid",xel)||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==="ArrowRight"){var b=q("#xnext",xel);if(b){e.preventDefault();b.click()}}
  else if(e.key==="ArrowLeft"){var p=q("#xprev",xel);if(p&&!p.disabled){e.preventDefault();p.click()}}
  else if(/^[1-4]$/.test(e.key)){var o=q('.xo[data-o="'+(+e.key-1)+'"]',xel);if(o){e.preventDefault();o.click()}}});
function xEndSec(){clearInterval(XR.timer);xstop();if(XR.si<XR.secs.length-1){XR.si++;xIntro();return}
  var d=exStore();d.att.push({id:XR.ex.id,mode:XR.mode,d:Date.now(),f:XR.f,a:XR.f.map(function(_,k){return XR.a[k]==null?null:XR.a[k]})});
  if(d.att.length>30)d.att=d.att.slice(-30);M.store.set(EK,d);var idx=d.att.length-1;xClose();location.hash="#/simres/"+idx}
function xClose(){clearInterval(XR&&XR.timer);xstop();XR=null;xel.hidden=true;xel.innerHTML="";document.documentElement.classList.remove("mp-exam")}
function xExit(){if(confirm(EXS.exitQ))xClose()}

/* ---------- result and review ---------- */
function vSimRes(k){var d=exStore(),a=d.att[+k];if(!a){location.replace("#/esame");return}var r=score(a),e=exById(a.id);if(!e){location.replace("#/esame");return}
  var sc=SCH(e),full=r.total!=null,TL=sc.lang||LL;
  var html=head(e.title+" · "+sc.name,EXS.result,'<a class="mp-ib" href="#/esame" aria-label="'+h(EXS.back)+'">'+I.back+'</a>');
  if(full)html+='<div class="mp-card mp-gauge"><div class="mp-score"><b class="'+(r.pass?'ok':'no')+'">'+r.total+'</b><small> / '+sc.total+'</small></div>'+pbar(r.total/sc.total,"red",sc.pass/sc.total)+
    '<p class="mp-pass '+(r.pass?'ok':'no')+'">'+h(r.pass?EXS.passed:EXS.notYet)+'</p>'+
    '<div class="mp-sub2">'+sc.groups.map(function(G,i){var v=r.g[G.id]||[0,0,0];
      return '<div><span>'+h(G.label)+'</span><b>'+v[2]+' / '+G.max+'</b>'+(G.min!=null?'<small>'+h(EXS.min(G.min))+'</small>':'')+pbar(v[2]/G.max,SKC[(i+1)%SKC.length],G.min!=null?G.min/G.max:null)+'</div>'}).join("")+'</div>'+
    '<p class="mp-p" style="margin-top:10px">'+h(sc.passText)+'</p></div>';
  var weak=null,wp=1;Object.keys(r.sk).forEach(function(s){var p=r.sk[s][0]/r.sk[s][1];if(p<wp){wp=p;weak=s}});
  html+='<h2 class="mp-h2">'+h(S.sections)+'</h2><div class="mp-card mp-skills">'+Object.keys(r.sk).map(function(s){var v=r.sk[s],L=skL(e,s);
    return '<div class="sk"><div class="t"><span>'+h(L[0])+'<i lang="'+TL+'">'+h(L[1])+'</i></span><span>'+v[0]+' / '+v[1]+'</span></div>'+pbar(v[0]/v[1],skColor(e,s))+'</div>'}).join("")+
    (weak?'<p class="mp-p" style="margin-top:12px"><b>'+h(EXS.weak(skL(e,weak)[0]))+'</b></p>':'')+'</div>';
  html+='<a class="mp-cta" href="#/simrev/'+k+'">'+h(EXS.review)+I.arrow+'</a><p class="mp-note">'+h(sc.notOfficial)+'</p>';
  show(html)}
function vSimRev(k){var d=exStore(),a=d.att[+k];if(!a){location.replace("#/esame");return}var e=exById(a.id);if(!e){location.replace("#/esame");return}
  var sc=SCH(e),TL=sc.lang||LL,who=sc.who||{N:"",F:"女: ",M:"男: "};
  var html=head(e.title,EXS.review,'<a class="mp-ib" href="#/simres/'+k+'" aria-label="'+h(EXS.back)+'">'+I.back+'</a>'),lastS=-1;
  a.f.forEach(function(f,n){var o=itemOf(e,f),it=o.it,mine=a.a[n],ok=xok(it,mine);
    if(f.s!==lastS){lastS=f.s;html+='<h2 class="mp-h2" lang="'+TL+'">'+h(o.sec.jp)+'</h2>'}
    var opt=function(i){if(it.ans)return h(i);var L=optLab(sc,i,o.part);L=L?L+". ":"";if(it.oi)return L+xpic(it.oi[i],"xpic sm");if(it.say)return L+xtx(it.say[i],sc);return L+xtx(it.o[i],sc)};
    html+='<div class="mp-card mp-rv '+(ok?'ok':'no')+'"><div class="mp-k">'+h(o.part.label||((sc.part||"")+o.part.n))+(o.part.kind?' · '+h(o.part.kind):'')+'</div>'+
      (o.part.text&&f.i===0?'<div class="xtext" lang="'+TL+'">'+xtx(o.part.text,sc)+'</div>':'')+(o.part.pics&&f.i===0?'<div class="xpics">'+o.part.pics.map(function(id,j){return '<span>'+xpic(id)+'<b>'+optLab(sc,j)+'</b></span>'}).join("")+'</div>':'')+
      (it.text?'<div class="xtext" lang="'+TL+'">'+xtx(it.text,sc)+'</div>':'')+(it.img?'<div class="xpicq">'+xpic(it.img,"xpic")+'</div>':'')+
      (it.scene?'<p lang="'+TL+'">➡ '+h(it.scene)+'</p>':'')+(it.q?'<p class="rq" lang="'+TL+'">'+xtx(it.q,sc)+'</p>':'')+
      (it.script?'<details class="rscript"><summary>'+h(EXS.script)+'</summary>'+it.script.map(function(l){return '<p><b>'+h(who[l[0]]||"")+'</b>'+(/^(it|fr|en|es|de)$/.test(sc.lang)&&typeof itHTML==="function"?itHTML(l[1],true):jpHTML(l[1],true))+'</p>'}).join("")+
        (it.say?it.say.map(function(t,i){return '<p><b>'+h(optLab(sc,i))+'.</b> '+xtx(t,sc)+'</p>'}).join(""):'')+'<button class="mp-mini alt" data-au="'+e.id+'-'+o.part.n+'-'+(f.i+1)+'">▶ '+h(EXS.listen)+'</button></details>':'')+
      '<p class="ra"><span>'+h(EXS.your)+':</span> <b class="'+(ok?'ok':'no')+'" lang="'+TL+'">'+(mine==null?h(EXS.empty):opt(mine))+'</b></p>'+
      (ok?'':'<p class="ra"><span>'+h(EXS.right)+':</span> <b class="ok" lang="'+TL+'">'+opt(it.ans?it.ans[0]:it.a)+'</b></p>')+
      (it.full?'<p class="ra" lang="'+TL+'">'+xtx(it.full,sc)+'</p>':'')+'<p class="re">'+h(it.e)+'</p></div>'});
  show(html);
  qa("[data-au]",view).forEach(function(b){b.onclick=function(){xstop();xau=new Audio("audio/exam/"+b.getAttribute("data-au")+".mp3");xau.play()}})}

/* quality check (only with ?audit=1): every clickable word must have a meaning */
if(/[?&]audit=1/.test(location.search))window.MPAUDIT=function(){
  var strs=[];function add(x){if(x==null)return;if(Array.isArray(x))x.forEach(add);else if(typeof x==="string")strs.push(x)}
  Object.keys(EX).forEach(function(k){(EX[k]||[]).forEach(function(it){add([it.q,it.e,it.a?it.a[0]:null,it.ask,it.au,it.jp,it.zh,it.it,it.full,it.fix,it.s?String(it.s).replace("＿",it.o?it.o[0]:""):null,it.t==="rep"?it.o.map(function(o){return o[0]}):null,it.t==="gap"?it.o:null,it.t==="ord"?[it.w,it.x]:null])})});
  Object.keys(DLG).forEach(function(k){(DLG[k]||[]).forEach(function(r){add(r[1])})});
  if(typeof EXW!=="undefined")Object.keys(EXW).forEach(function(k){add(EXW[k][0])});
  Object.keys(CULT).forEach(function(k){CULT[k].forEach(function(c){add([c.i,c.p,c.it,c.jp,c.cn,c.fr,c.es,c.x,(c.w||[]).map(function(w){return w[0]}),c.q?[c.q.q,c.q.e]:null])})});
  if(typeof W!=="undefined")W.forEach(function(w){add(w[0])});
  READ.forEach(function(r){add(r.intro);r.lines.forEach(function(l){add(l[0])});(r.gloss||[]).forEach(function(g){add(g[0])})});
  var render=ZH?function(t){return /[一-鿿]/.test(t)?linkCult(t,[]):itHTML(t)}:mixHTML;
  var div=document.createElement("div"),seen={},miss={};
  function chk(e){var k=e.getAttribute("data-say");if(seen[k])return;seen[k]=1;var m=meaning(k);seen[k]=m||1;if(!m)miss[k]=1}
  strs.forEach(function(t){try{div.innerHTML=render(t)}catch(x){return}qa(".w[data-say]",div).forEach(chk)});
  qa(".book .w[data-say]").forEach(chk);
  /* everything the course can say aloud (to generate and check the audio files) */
  var says={};function sa(x){if(x&&typeof x==="string"&&(ZH?/[A-Za-zÀ-ÿ]/.test(x)&&!/[\u3040-\u9fff]/.test(x):/[\u3040-\u9fff]/.test(x)))says[x.trim().replace(/\s+/g," ")]=1}
  Object.keys(seen).forEach(sa);qa("[data-say]").forEach(function(e){sa(e.getAttribute("data-say"))});
  Object.keys(EX).forEach(function(k){(EX[k]||[]).forEach(function(it){sa(it.au);sa(it.jp);sa(it.zh);sa(it.full);if(it.a)it.a.forEach(sa);if(it.o)it.o.forEach(sa);if(it.w&&!it.w.length===2)it.w.forEach(sa);
    sa(it.fix);sa(it.ask);if(it.t==="gap")sa(String(it.s).replace("＿",it.o[0]));if(it.t==="rep")sa(it.o[0][0]);if(it.t==="tone")sa(it.s)})});
  Object.keys(DLG).forEach(function(k){(DLG[k]||[]).forEach(function(r){sa(r[1])})});
  if(typeof EXW!=="undefined")Object.keys(EXW).forEach(function(k){sa(EXW[k][0])});
  if(typeof W!=="undefined")W.forEach(function(w){sa(w[0])});
  Object.keys(CULT).forEach(function(k){CULT[k].forEach(function(c){sa(c.i);(c.w||[]).forEach(function(w){sa(w[0])})})});
  (window.TONEDRILL||[]).forEach(function(r){sa(r[0])});
  return {total:Object.keys(seen).length,miss:Object.keys(miss),all:seen,says:Object.keys(says)}};
/* offline support: the same service worker as the home page (scope: the whole app) */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){try{navigator.serviceWorker.register("../../sw.js",{scope:"../../"}).catch(function(){})}catch(e){}}
/* ---------- every word of the language being learned can be heard (courses with "tapAll" in courses.json) ----------
   For courses whose learner language is in another script (it-zh: Chinese around Italian) any Latin word that the course
   dictionary knows becomes tappable, also where the text was written without {braces}. Links, buttons, labels and
   summaries keep their own tap; word cards already have their play button. After a question is answered, its options
   and tiles in the language being learned play when tapped. */
if(C.tapAll&&typeof linkMixed==="function"){
  document.documentElement.classList.add("mp-tapall");
  var TA_SKIP=".mpn,.scn-who,a,button,input,textarea,select,label,summary,script,style,svg,.w,[data-say],.wi,.tip,.mpw,[lang=und-fonipa]";
  var taNode=function(n){var t=n.nodeValue,p=n.parentElement;if(!p||!/[A-Za-zÀ-ÖØ-öø-ÿ]{2}/.test(t)||p.closest(TA_SKIP))return;
    var h=linkMixed(t);if(h.indexOf('class="w"')<0)return;var f=document.createElement("span");f.innerHTML=h;
    var frag=document.createDocumentFragment();while(f.firstChild)frag.appendChild(f.firstChild);p.replaceChild(frag,n)};
  var taScan=function(root){if(root.nodeType===3){taNode(root);return}if(root.nodeType!==1||(root.closest&&root.closest(TA_SKIP)))return;
    var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[],n;while((n=tw.nextNode()))a.push(n);a.forEach(taNode)};
  var taQ=[],taT=0;
  new MutationObserver(function(ms){ms.forEach(function(m){for(var i=0;i<m.addedNodes.length;i++)taQ.push(m.addedNodes[i])});
    if(!taT)taT=requestAnimationFrame(function(){taT=0;var q=taQ;taQ=[];q.forEach(function(n){if(n.isConnected)taScan(n)})})}).observe(document.body,{childList:true,subtree:true});
  taScan(document.body);
  /* answered questions: disabled options let the tap through (CSS), and the option under the finger is spoken */
  document.addEventListener("click",function(e){var q=e.target.closest&&e.target.closest(".q");if(!q)return;
    var done=q.dataset.locked||q.querySelector(".opt:disabled,.xtile:disabled,.xword:disabled,.xopt:disabled");if(!done)return;
    var hit=null;qa(".opt[lang],.xtile[lang],.xword[lang],.xopt [lang]",q).forEach(function(b){var r=b.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)hit=b});
    if(hit){var t=hit.textContent.replace(/\s+/g," ").trim();if(t&&!e.target.closest("[data-say]"))speak(t)}});
}
/* first visit straight to the page: land on Today */
if(!location.hash||location.hash==="#"||location.hash==="#mappa")try{history.replaceState(null,"","#/oggi")}catch(e){}
render();
})();
