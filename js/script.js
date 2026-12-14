/* =========================================================
   SOFIA ZOLI – funzioni del sito
   1) misure e allineamento delle scritte
   2) menu: sezione attiva e menu su telefono
   3) ritorno dalla pagina galleria
   4) rassegna stampa (freccette) e video
   5) Mobile (wireframe telefono): una schermata alla volta
   6) Video: UN SOLO punto di controllo (quale file, quando parte, quando si ferma)
   Per cambiare testi e foto NON serve toccare questo file.
   ========================================================= */

/* Telefono con schermate separate (sotto i 768px): vedi la sezione 5 in fondo */
const schermate = window.matchMedia('(max-width: 767px)');
const piccolo = window.matchMedia('(max-width: 767px), (max-height: 500px) and (max-width: 1000px)')   // telefono (anche in orizzontale);
const radice = document.documentElement;

/* ---------- 1. Misure ---------- */

const tela2d = document.createElement('canvas').getContext('2d');

function impostaFont(el) {
  const s = getComputedStyle(el);
  tela2d.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
}

/* Adatta una scritta grande (menu, nome, titoli, pulsanti) alla larghezza e
   alla posizione del wireframe, qualunque sia il font del computer. */
function posa(el, u, altro) {
  el.style.cssText = el.getAttribute('data-stile');   // riparte da zero
  if (piccolo.matches) return;

  const stile = getComputedStyle(el);
  let x = parseFloat(stile.getPropertyValue('--x'));
  let b = parseFloat(stile.getPropertyValue('--b'));
  let w = parseFloat(stile.getPropertyValue('--w'));
  if (altro) {                       // misure diverse (navbar ridotta)
    ({ x, b, w } = altro);
    el.style.fontSize = `${altro.corpo * u}px`;
  }
  const testo = el.textContent.trim().toUpperCase();

  impostaFont(el);
  const m = tela2d.measureText(testo);
  const largo = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const spazio = (w * u - largo) / (testo.length - 1);
  el.style.letterSpacing = `${spazio}px`;

  // trova la linea di base delle lettere
  const sonda = document.createElement('span');
  sonda.style.cssText = 'display:inline-block;width:0;height:0';
  el.appendChild(sonda);
  const base = sonda.getBoundingClientRect().bottom - el.getBoundingClientRect().top;
  sonda.remove();

  // le scritte dei pulsanti sono dentro il pulsante: sottraggo la sua posizione
  const pulsante = el.closest('.pulsante');
  const ox = pulsante ? parseFloat(getComputedStyle(pulsante).getPropertyValue('--x')) + 1.5 : 0;
  const oy = pulsante ? parseFloat(getComputedStyle(pulsante).getPropertyValue('--y')) + 1.5 : 0;
  el.style.margin = '0';
  el.style.left = `${(x - ox) * u + m.actualBoundingBoxLeft}px`;
  el.style.top = `${(b - oy) * u - base}px`;
}

/* Calcola la spaziatura tra lettere perché il testo vada a capo come nel wireframe:
   una frase campione deve essere larga quanto lì. */
function calibra(selettore, variabile, campione, larghezza) {
  radice.style.removeProperty(variabile);
  if (piccolo.matches) return;
  const el = document.querySelector(selettore);
  if (!el) return;
  impostaFont(el);
  const corpo = parseFloat(getComputedStyle(el).fontSize);
  const u = corpo / (selettore === '.testo' ? 17.3 : 17.4);
  const spazio = (larghezza * u - tela2d.measureText(campione).width) / campione.length;
  radice.style.setProperty(variabile, `${spazio / corpo}em`);
}

let eraDesktop = !piccolo.matches;         // l'ultima volta si è lavorato con le misure del desktop?
function aggiorna() {
  radice.style.setProperty('--u', `${Math.min(radice.clientWidth, 1440) / 1440}px`);
  const u = Math.min(radice.clientWidth, 1440) / 1440;
  // Telefono: le misure millimetriche delle scritte servono solo al desktop e qui non girano.
  // Se si arriva dal desktop (finestra ristretta) basta azzerare una volta ciò che aveva calcolato.
  if (piccolo.matches) {
    if (eraDesktop) {
      document.querySelectorAll('main .posa, .barra-nav .posa').forEach(el => { el.style.cssText = el.getAttribute('data-stile'); });
      radice.style.removeProperty('--sp-testo'); radice.style.removeProperty('--sp-presentazione');
      document.querySelector('.tela').style.removeProperty('--sposta');
      eraDesktop = false;
    }
    intestazione.classList.toggle('ridotta', ridotta);
    return;
  }
  eraDesktop = true;
  document.querySelectorAll('main .posa').forEach(el => posa(el, u));
  preparaMenu(u);
  disponiRassegna(u);
  calibra('.testo', '--sp-testo',
    'sunt in culpa qui officia deserunt mollit anim id est laborum.', 445.2);
  calibra('.presentazione', '--sp-presentazione',
    'Dirige il format di poesia in strada Raw Poetry,', 383);
}

/* Le righe della rassegna hanno altezze diverse: misuro l'elenco e sistemo di conseguenza
   le freccette, Galleria e Contatti. (5130 = inizio elenco, 5602 = fondo del riquadro foto) */
function disponiRassegna(u) {
  const tela = document.querySelector('.tela');
  if (piccolo.matches) { tela.style.removeProperty('--sposta'); return; }
  const freccia = 5130 + document.getElementById('elenco-rassegna').offsetHeight / u + 8;
  tela.style.setProperty('--y-freccette', freccia);
  tela.style.setProperty('--sposta', Math.max(freccia + 42, 5602) + 34 - 5844);
}

/* ----- Navbar grande (in cima) e ridotta (scorrendo) ----- */

const intestazione = document.querySelector('.barra-nav');
const voci = [...intestazione.querySelectorAll('a.posa')];
let ridotta = window.scrollY > 40;     // pagina ricaricata a metà: subito ridotta

/* Calcola una volta le due disposizioni delle voci: così lo script può
   passare dall'una all'altra. Nella ridotta: testo 17, stesso margine ai
   lati (98) e spazi uguali tra le voci. */
function preparaMenu(u) {
  const animata = intestazione.classList.contains('anima');
  intestazione.classList.remove('anima');          // misuro senza animazioni

  const larghezze = voci.map(a => parseFloat(a.style.getPropertyValue('--w') ||
    getComputedStyle(a).getPropertyValue('--w')) * 17 / 21);
  // 23 = larghezza dell'icona Instagram, che chiude la riga a destra
  const spazio = (1440 - 2 * 98 - 23 - larghezze.reduce((s, w) => s + w, 0)) / voci.length;

  const prendi = a => ({
    fontSize: a.style.fontSize, letterSpacing: a.style.letterSpacing,
    left: a.style.left, top: a.style.top, margin: a.style.margin
  });
  let x = 98;
  voci.forEach((a, i) => {
    posa(a, u, { x, b: 34, w: larghezze[i], corpo: 17 });
    const piccola = prendi(a);
    posa(a, u);
    a.stati = { ridotta: piccola, grande: prendi(a) };
    x += larghezze[i] + spazio;
  });
  applicaStato();
  intestazione.offsetHeight;                       // applica prima di riattivare
  if (animata) intestazione.classList.add('anima');
}

function applicaStato() {
  intestazione.classList.toggle('ridotta', ridotta);
  if (piccolo.matches) return;                     // su telefono basta il CSS
  voci.forEach(a => Object.assign(a.style, a.stati[ridotta ? 'ridotta' : 'grande']));
}

/* Si riduce oltre i 40px, torna grande sotto i 10px (così non "sfarfalla") */
function controllaBarra() {
  const nuovo = ridotta ? window.scrollY >= 10 : window.scrollY > 40;
  if (nuovo !== ridotta) { ridotta = nuovo; applicaStato(); }
}
window.addEventListener('scroll', controllaBarra, { passive: true });
window.addEventListener('load', () => setTimeout(() => {
  controllaBarra();
  intestazione.offsetHeight;
  intestazione.classList.add('anima');
}, 100));

document.querySelectorAll('.posa').forEach(el =>
  el.setAttribute('data-stile', el.getAttribute('style') || ''));
aggiorna();
document.fonts.ready.then(aggiorna);

/* ---------- 2. Menu ---------- */

const zone = [...document.querySelectorAll('.zona, .piede')];
const menu = document.getElementById('menu');
const hamburger = document.querySelector('.hamburger');

function segna(id) {
  voci.forEach(a => {
    if (a.hash === '#' + id) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}

function inFondo() {
  return window.innerHeight + window.scrollY >= radice.scrollHeight - 2;
}

/* Altezza della navbar ridotta: è quella che conta quando si arriva a una sezione */
function altezzaRidotta() {
  return piccolo.matches ? 48 : 56 * Math.min(radice.clientWidth, 1440) / 1440;
}

/* Voce cliccata: resta evidenziata finché non si scorre a mano. Serve perché
   sugli schermi alti la pagina finisce prima di portare Galleria in cima. */
let scelta = null;

let osservatore;
const visibili = new Set();

function evidenzia() {
  if (schermate.matches) return;                   // su telefono la voce attiva la decide la sezione 5
  if (scelta) return segna(scelta.id);
  if (inFondo()) return segna('contatti');
  const attive = zone.filter(z => visibili.has(z));
  if (attive.length) segna(attive[attive.length - 1].id);
}

/* Sezione attiva: quella che attraversa una riga sottile poco sotto la navbar.
   Su telefono la zona è solo un "segnalibro" all'inizio della sezione, quindi
   si considera l'ultima superata. */
function osserva() {
  if (schermate.matches) return;
  if (osservatore) osservatore.disconnect();
  visibili.clear();
  const riga = Math.round(altezzaRidotta()) + 40;
  const alto = window.innerHeight;
  // su telefono guardo tutto ciò che sta sopra la riga, su computer solo la riga
  const margine = piccolo.matches
    ? `100000px 0px -${Math.max(alto - riga, 0)}px 0px`
    : `-${riga}px 0px -${Math.max(alto - riga - 1, 0)}px 0px`;

  osservatore = new IntersectionObserver(eventi => {
    eventi.forEach(e => e.isIntersecting ? visibili.add(e.target) : visibili.delete(e.target));
    evidenzia();
  }, { rootMargin: margine });

  zone.forEach(z => osservatore.observe(z));
}
osserva();

window.addEventListener('scroll', () => {
  if (scelta) {
    const lontano = Math.abs(window.scrollY - scelta.y) > 3;
    if (!lontano) scelta.arrivata = true;
    else if (scelta.arrivata) scelta = null;       // si è ripartiti da lì
  }
  evidenzia();
}, { passive: true });

// se si scorre a mano mentre la pagina si muove, la scelta decade
const lascia = () => { scelta = null; };
['wheel', 'touchstart', 'pointerdown'].forEach(t => window.addEventListener(t, lascia, { passive: true }));
document.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) lascia();
});

voci.forEach(a => a.addEventListener('click', () => {
  if (schermate.matches) return;                   // su telefono si cambia schermata (sezione 5)
  const zona = document.querySelector(a.hash);
  const margine = parseFloat(getComputedStyle(zona).scrollMarginTop);
  const arrivo = zona.getBoundingClientRect().top + window.scrollY - margine;
  const y = Math.max(0, Math.min(arrivo, radice.scrollHeight - window.innerHeight));
  scelta = { id: zona.id, y, arrivata: Math.abs(window.scrollY - y) <= 3 };
  segna(zona.id);
}));

function chiudiMenu() {
  menu.classList.remove('aperto');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-label', 'Apri il menu');
}

hamburger.addEventListener('click', () => {
  const aperto = menu.classList.toggle('aperto');
  hamburger.setAttribute('aria-expanded', String(aperto));
  hamburger.setAttribute('aria-label', aperto ? 'Chiudi il menu' : 'Apri il menu');
});
voci.forEach(a => a.addEventListener('click', chiudiMenu));
// su telefono: un tocco fuori dal menu lo chiude
document.addEventListener('click', e => {
  if (menu.classList.contains('aperto') && !intestazione.contains(e.target)) chiudiMenu();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('aperto')) { chiudiMenu(); hamburger.focus(); }
});

window.addEventListener('resize', () => { aggiorna(); osserva(); });
schermate.addEventListener('change', () => osserva());

/* ---------- 3. Ritorno dalla pagina galleria (index.html#galleria) ----------
   La posizione esatta di Galleria si conosce solo dopo le misure qui sopra:
   ci torno subito e di nuovo a pagina caricata, senza scorrimento animato. */
if (location.hash === '#galleria' && !schermate.matches &&
    performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
  let mosso = false;                  // se l'utente scorre, non lo riporto indietro
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t =>
    window.addEventListener(t, () => { mosso = true; }, { once: true, passive: true }));
  const torna = () => {
    if (mosso) return;
    const zona = document.getElementById('galleria');
    zona.scrollIntoView({ behavior: 'instant' });
    scelta = { id: 'galleria', y: window.scrollY, arrivata: true };
    segna('galleria');
    controllaBarra();
  };
  torna();
  document.fonts.ready.then(torna);
  window.addEventListener('load', () => requestAnimationFrame(torna));
}

/* ---------- 4. Rassegna stampa: le freccette mostrano o nascondono gli altri articoli ---------- */
const freccette = document.getElementById('altri-articoli');
freccette.addEventListener('click', () => {
  const prima = freccette.getBoundingClientRect().top;
  const aperta = document.querySelector('.tela').classList.toggle('tutti');
  disponiRassegna(Math.min(radice.clientWidth, 1440) / 1440);
  freccette.setAttribute('aria-expanded', String(aperta));
  freccette.setAttribute('aria-label', aperta ? 'Nascondi gli altri articoli' : 'Mostra gli altri articoli');
  scelta = null;
  // chiudendo, le freccette restano dov'erano sullo schermo (la pagina non "salta")
  if (!aperta) window.scrollBy({ top: freccette.getBoundingClientRect().top - prima, behavior: 'instant' });
});

/* ----- Curriculum: prima di scaricarlo chiede conferma ----- */
const domanda = document.getElementById('chiedi-curriculum');
document.getElementById('curriculum').addEventListener('click', e => { e.preventDefault(); domanda.showModal(); });
domanda.querySelector('button').addEventListener('click', () => domanda.close());
domanda.querySelector('a').addEventListener('click', () => setTimeout(() => domanda.close(), 100));
domanda.addEventListener('click', e => { if (e.target === domanda) domanda.close(); });

/* ----- "Meno movimento": chi lo ha attivato non vede video in movimento (vedi anche la sezione 6) ----- */
const menoMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ----- Freccia "torna su" (solo telefono, appare dopo un po' di scorrimento) ----- */
const tornaSu = document.querySelector('.torna-su');
if (tornaSu) {
  const mostra = () => tornaSu.classList.toggle('visibile', window.scrollY > 900);
  window.addEventListener('scroll', mostra, { passive: true });
  mostra();
}

/* =========================================================
   6. VIDEO – un solo punto di controllo
   ---------------------------------------------------------
   Perché così: sul telefono i video pesano e Safari (iPhone) è severo.
   Regole che questo codice rispetta:
   • Nel codice HTML i video NON hanno "src": il file giusto lo sceglie qui
     (data-src = versione desktop, data-src-m = versione leggera per il telefono).
   • Telefono: nessun byte di video finché la schermata non è aperta; i video
     della schermata si scaricano quando sono vicini alla vista (una schermata
     di margine) e partono quando se ne vede almeno un quarto.
   • Al massimo 2 video in riproduzione; quelli fuori vista o di una schermata
     lasciata si fermano (e, lasciando la schermata, si svuotano per liberare
     rete e memoria).
   • Se l'utente ha "Meno movimento", "Risparmio dati" o una rete 2G: nessun
     video, resta l'immagine di attesa.
   • Se il browser rifiuta l'avvio (iPhone in "Risparmio energia"), non si
     riprova in ciclo: si aspetta un tocco dell'utente, che sblocca tutto.
   • Desktop: stesso comportamento di prima (file desktop, i video "pigro"
     partono quando si vedono). La copertina parte da sola come sempre.
   ========================================================= */
const controlloVideo = (() => {
  const tutti = [...document.querySelectorAll('video[data-src]')];
  const connessione = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  let corrente = document.body.getAttribute('data-schermata') || 'home';   // schermata aperta (solo telefono): la sceglie già lo script all'inizio di index.html
  let paginaPronta = document.readyState === 'complete';   // la copertina aspetta che la pagina sia disegnata
  let gestoFatto = false;         // l'utente ha già toccato lo schermo?
  let osservatoreVicino = null, osservatoreVisibile = null;
  const stato = new Map();        // per ogni video: { vicino, visibile, rifiutato, errore }

  tutti.forEach(v => {
    stato.set(v, { vicino: false, visibile: false, rifiutato: false, errore: false });
    v.defaultMuted = true; v.muted = true; v.playsInline = true;   // Safari lo legge anche da qui
    v.addEventListener('canplay', () => esamina());
    v.addEventListener('error', () => { if (v.getAttribute('src')) { stato.get(v).errore = true; } });
  });

  const telefono = () => schermate.matches;
  /* quali video gestisce questo codice: sul telefono tutti, sul desktop solo i "pigro" (come prima) */
  const gestiti = () => telefono() ? tutti : tutti.filter(v => v.classList.contains('pigro'));
  const schermataDi = v => v.closest('[data-schermata]')?.getAttribute('data-schermata');
  const inOrdine = lista => lista.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);

  /* Si possono usare i video? (movimento ridotto, risparmio dati, rete molto lenta: no) */
  function consentiti() {
    if (menoMovimento.matches) return false;
    if (connessione && (connessione.saveData || /^(slow-)?2g$/.test(connessione.effectiveType || ''))) return false;
    return true;
  }

  function impostaPoster() {
    tutti.forEach(v => {
      const daMostrare = telefono() ? schermataDi(v) === corrente : true;
      const file = telefono() ? v.dataset.posterM : v.dataset.poster;
      if (daMostrare && file && v.getAttribute('poster') !== file) v.setAttribute('poster', file);
    });
  }

  function carica(v) {
    const file = telefono() ? v.dataset.srcM : v.dataset.src;
    if (!file || v.getAttribute('src') === file) return;
    stato.get(v).errore = false;
    v.preload = telefono() || !v.classList.contains('pigro') ? 'auto' : 'none';   // come prima sul desktop
    v.setAttribute('src', file);
  }

  function scarica(v) {                       // libera rete e memoria; resta l'immagine di attesa
    if (!v.getAttribute('src')) return;
    v.pause(); v.removeAttribute('src'); v.load();
  }

  function avvia(v) {                         // un solo punto dove si chiama play()
    const s = stato.get(v);
    if (!v.paused || s.errore) return;
    if (telefono() && v.readyState < 3) return;   // telefono: si aspetta che ci siano dati (evento canplay); desktop: play() avvia anche il download, come prima
    if (s.rifiutato && !gestoFatto) return;   // già rifiutato: aspetto un tocco, non riprovo in ciclo
    const p = v.play();
    if (p && p.catch) p.catch(e => {
      if (e && e.name === 'NotAllowedError') s.rifiutato = true;   // Safari: risparmio energia o nessun gesto
      /* AbortError = ho messo io in pausa: non è un problema */
    });
  }

  /* Il cuore: guarda lo stato di tutti i video e decide chi carica, chi parte, chi si ferma */
  function esamina() {
    const tel = telefono();
    const ok = consentiti();
    const lista = inOrdine(gestiti().slice());
    let inRiproduzione = 0;
    lista.forEach(v => {
      const s = stato.get(v);
      const miaSchermata = !tel || schermataDi(v) === corrente;
      if (!miaSchermata || !ok) { if (tel || !ok) scarica(v); v.pause(); return; }
      // la copertina del telefono aspetta che la pagina sia disegnata, così non compete con testo e stili
      const puoCaricare = tel ? (v.classList.contains('pigro') || paginaPronta) : true;
      if (s.vicino && puoCaricare) carica(v);
      if (s.visibile && v.getAttribute('src') && inRiproduzione < (tel ? 2 : Infinity)) {
        inRiproduzione++; avvia(v);
      } else if (!v.paused) v.pause();
    });
  }

  function armaOsservatori() {
    if (osservatoreVicino) osservatoreVicino.disconnect();
    if (osservatoreVisibile) osservatoreVisibile.disconnect();
    const tel = telefono();
    const margineV = `${Math.max(window.innerHeight, 400)}px 0px`;   // circa una schermata di anticipo
    osservatoreVicino = new IntersectionObserver(el => {
      el.forEach(e => { stato.get(e.target).vicino = e.isIntersecting; });
      esamina();
    }, { rootMargin: tel ? margineV : '200px' });
    osservatoreVisibile = new IntersectionObserver(el => {
      el.forEach(e => { stato.get(e.target).visibile = e.isIntersecting; });
      esamina();
    }, { rootMargin: tel ? '0px' : '200px', threshold: tel ? [0, 0.25] : [0] });
    gestiti().forEach(v => {
      stato.get(v).vicino = false; stato.get(v).visibile = false;
      osservatoreVicino.observe(v); osservatoreVisibile.observe(v);
    });
    // desktop: come prima, i video si caricano subito (preload="none": nessun byte finché non servono)
    if (!tel) gestiti().forEach(carica);
  }
  /* sorgenti della copertina: sul desktop subito (con autoplay), sul telefono dopo il disegno della pagina */
  function preparaCopertina() {
    const cop = tutti.find(v => v.hasAttribute('autoplay'));
    if (!cop) return;
    // la copertina tiene l'attributo "autoplay" anche sul telefono: è il modo con cui Safari la fa partire da sola
    // appena il file arriva. Con "Meno movimento" o risparmio dati invece resta ferma sull'immagine.
    if (!consentiti()) { cop.removeAttribute('autoplay'); return; }
    if (!telefono()) carica(cop);
  }

  /* Il primo tocco dell'utente sblocca i video che il browser aveva rifiutato */
  function dopoGesto() {
    if (gestoFatto) return;
    gestoFatto = true;
    stato.forEach(s => { s.rifiutato = false; });
    esamina();
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(t => window.addEventListener(t, dopoGesto, { passive: true, once: true }));

  /* Pagina in secondo piano: tutto in pausa; al ritorno ripartono solo quelli in vista */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) gestiti().forEach(v => v.pause()); else esamina();
  });
  menoMovimento.addEventListener('change', () => { if (menoMovimento.matches) tutti.forEach(scarica); else esamina(); });

  /* La copertina del telefono parte appena la pagina è stata disegnata */
  // (non si aspetta l'evento "load", che arriva tardi: bastano due fotogrammi dopo che la pagina è pronta,
  //  così testo e immagine d'attesa sono già visibili e il video parte quasi subito)
  function paginaDisegnata() {
    const fatto = () => { paginaPronta = true; esamina(); };
    requestAnimationFrame(() => requestAnimationFrame(fatto));
  }
  paginaDisegnata();

  /* Si passa da telefono a desktop (rotazione, finestra ridimensionata): si ricomincia da capo con i file giusti */
  schermate.addEventListener('change', () => {
    tutti.forEach(scarica);
    impostaPoster(); preparaCopertina(); armaOsservatori(); esamina();
  });

  /* Dentro un tocco sul menu (telefono): l'utente ha appena dato un gesto, quindi qui
     si fanno partire subito i primi video della schermata che sta per aprirsi.
     In questo modo anche in "Risparmio energia" Safari li lascia partire. */
  document.addEventListener('click', e => {
    if (!telefono() || !consentiti()) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const nome = a.hash.slice(1) === 'contatti' ? 'rassegna' : a.hash.slice(1);
    if (!NOMI_SCHERMATE.includes(nome)) return;
    gestoFatto = true; stato.forEach(s => { s.rifiutato = false; });
    inOrdine(tutti.filter(v => schermataDi(v) === nome)).slice(0, 2).forEach(v => {
      carica(v); v.play().catch(() => {});      // dentro il tocco: sblocca la riproduzione di questi video
    });
  }, true);

  impostaPoster();
  preparaCopertina();
  armaOsservatori();

  return {
    /* chiamata quando si apre una schermata (telefono) */
    schermata(nome) {
      const cambiata = nome !== corrente;
      corrente = nome;
      impostaPoster();
      if (cambiata) tutti.forEach(v => { if (schermataDi(v) !== nome) scarica(v); });
      esamina();
    }
  };
})();


/* =========================================================
   5. MOBILE (wireframe telefono) – sotto i 768px
   Sul telefono il sito è fatto di "schermate": Home, Biografia,
   Spettacoli, Progetti e Format, Rassegna stampa (con i Contatti
   sotto). Se ne vede una sola, scelta con l'indirizzo:
   index.html#biografia, #spettacoli, #progetti, #rassegna, #contatti.
   La voce Galleria apre la pagina galleria.html.
   Sopra i 767px questa sezione non fa nulla.
   ========================================================= */
const NOMI_SCHERMATE = ['home', 'biografia', 'spettacoli', 'progetti', 'rassegna'];
const principale = document.querySelector('main');
const piede = document.getElementById('contatti');
const voceGalleria = voci.find(a => a.getAttribute('data-originale') === '#galleria' || a.hash === '#galleria');
let spostati = [];                       // elenco di ciò che sposto, per rimetterlo a posto sul desktop

/* sposta un elemento ricordando dov'era (così sul desktop torna tutto com'è) */
function sposta(nodo, nuovoPadre, prima) {
  spostati.push({ nodo, padre: nodo.parentNode, dopo: nodo.nextSibling });
  nuovoPadre.insertBefore(nodo, prima || null);
}
function creaBlocco(classe, prima, padre) {
  const b = document.createElement('div');
  b.className = classe;
  spostati.push({ nodo: b, nuovo: true });
  padre.insertBefore(b, prima);
  return b;
}

/* Prepara la struttura del telefono: foto in colonna, poesia in fondo, TEDx nei Contatti */
function preparaMobile() {
  if (spostati.length) return;
  document.querySelectorAll('main > section[data-schermata]:not(.apertura)').forEach(sez => {
    const foto = [...sez.querySelectorAll(':scope > figure.foto')].filter(f => !f.querySelector('video[data-src*="video-tedx"]'));
    if (foto.length) {
      const colonna = creaBlocco('mb-foto', foto[0], sez);
      foto.forEach(f => sposta(f, colonna));
    }
  });
  const poesia = document.querySelector('.spettacoli .poesia');
  const fonte = document.querySelector('.spettacoli .fonte');
  if (poesia && fonte) {
    const sez = poesia.closest('section');
    const chiusa = creaBlocco('mb-chiusa', null, sez);
    sposta(poesia, chiusa); sposta(fonte, chiusa);
  }
  const tedx = document.querySelector('video[data-src*="video-tedx"]')?.closest('figure');
  if (tedx) sposta(tedx, piede, piede.firstChild);
  // nella rassegna la virgola dopo la testata ("La Stampa, titolo") non serve più: la testata sta nella barra rosa
  document.querySelectorAll('.rassegna .barra > span').forEach(span => {
    const testo = span.lastChild;
    if (testo && testo.nodeType === 3 && /^,\s*/.test(testo.nodeValue)) {
      spostati.push({ testo, originale: testo.nodeValue });
      testo.nodeValue = testo.nodeValue.replace(/^,\s*/, '');
    }
  });
  if (voceGalleria) { voceGalleria.setAttribute('data-originale', '#galleria'); voceGalleria.setAttribute('href', 'galleria.html'); }
}

/* Rimette tutto come sul desktop */
function disfaiMobile() {
  while (spostati.length) {
    const s = spostati.pop();
    if (s.testo) s.testo.nodeValue = s.originale;
    else if (s.nuovo) s.nodo.remove(); else s.padre.insertBefore(s.nodo, s.dopo);
  }
  if (voceGalleria) voceGalleria.setAttribute('href', '#galleria');
  document.body.removeAttribute('data-schermata');
  document.body.classList.remove('su-scuro');
}

/* Quale schermata chiede l'indirizzo? */
function schermataDaIndirizzo() {
  const nome = location.hash.slice(1);
  if (nome === 'contatti') return { nome: 'rassegna', vaiA: 'contatti' };
  if (NOMI_SCHERMATE.includes(nome)) return { nome };
  return { nome: 'home' };
}

function mostraSchermata(conDissolvenza) {
  if (!schermate.matches) return;
  if (location.hash === '#galleria') { location.replace('galleria.html'); return; }
  preparaMobile();
  const { nome, vaiA } = schermataDaIndirizzo();
  document.body.setAttribute('data-schermata', nome);
  // voce attiva (aria-current)
  voci.forEach(a => {
    const attiva = a.hash === '#' + (vaiA || nome);
    if (attiva) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  // i video: li decide il punto di controllo della sezione 6 (parte solo quelli di questa schermata)
  controlloVideo.schermata(nome);
  if (vaiA) document.getElementById('titolo-' + vaiA).scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
  // il focus passa al titolo della schermata appena aperta
  const titolo = vaiA ? document.getElementById('titolo-contatti')
    : (nome === 'home' ? document.querySelector('.nome') : document.getElementById('titolo-' + nome));   // (prima il selettore trovava sempre il titolo di Biografia)
  if (titolo) { titolo.setAttribute('tabindex', '-1'); if (conDissolvenza) titolo.focus({ preventScroll: true }); }
  if (conDissolvenza) {
    principale.classList.remove('dissolvenza'); piede.classList.remove('dissolvenza');
    void principale.offsetWidth;                         // riavvia l'animazione
    principale.classList.add('dissolvenza'); piede.classList.add('dissolvenza');
  }
  controllaScuro();
}

/* HOME in alto a sinistra diventa bianca quando è sopra i Contatti (sfondo scuro) */
function controllaScuro() {
  const sopra = schermate.matches && getComputedStyle(piede).display !== 'none' &&
    piede.getBoundingClientRect().top < 44;
  document.body.classList.toggle('su-scuro', sopra);
}
window.addEventListener('scroll', () => { if (schermate.matches) controllaScuro(); }, { passive: true });

window.addEventListener('hashchange', () => mostraSchermata(true));
window.addEventListener('pageshow', e => { if (e.persisted) mostraSchermata(false); });
schermate.addEventListener('change', () => {
  if (schermate.matches) mostraSchermata(false); else disfaiMobile();
});
mostraSchermata(false);

