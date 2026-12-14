/* =========================================================
   SOFIA ZOLI – funzioni del sito
   1) misure e allineamento delle scritte
   2) menu: sezione attiva e menu su telefono
   3) ritorno dalla pagina galleria
   4) rassegna stampa (freccette) e video
   5) Mobile (wireframe telefono): una schermata alla volta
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

function aggiorna() {
  radice.style.setProperty('--u', `${Math.min(radice.clientWidth, 1440) / 1440}px`);
  const u = Math.min(radice.clientWidth, 1440) / 1440;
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

/* ----- "Meno movimento": chi lo ha attivato non vede video in movimento ----- */
const menoMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
if (menoMovimento.matches) document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

/* ----- Freccia "torna su" (solo telefono, appare dopo un po' di scorrimento) ----- */
const tornaSu = document.querySelector('.torna-su');
if (tornaSu) {
  const mostra = () => tornaSu.classList.toggle('visibile', window.scrollY > 900);
  window.addEventListener('scroll', mostra, { passive: true });
  mostra();
}

/* ----- Video più in basso nella pagina: partono quando si vedono, si fermano
   quando escono dallo schermo (così non rallentano il caricamento). ----- */
const guardaVideo = new IntersectionObserver(elenco => elenco.forEach(({ target, isIntersecting }) => {
  if (isIntersecting && !menoMovimento.matches) target.play().catch(() => {});   // se il browser rifiuta, resta l'immagine
  else target.pause();
}), { rootMargin: '200px' });
document.querySelectorAll('video.pigro').forEach(v => { v.muted = true; guardaVideo.observe(v); });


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
const videoHome = document.querySelector('.apertura video');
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
    const foto = [...sez.querySelectorAll(':scope > figure.foto')].filter(f => !f.querySelector('video[src*="video-tedx"]'));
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
  const tedx = document.querySelector('video[src*="video-tedx"]')?.closest('figure');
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
  // il video della copertina gira solo nella home
  if (videoHome) {
    if (nome === 'home' && !menoMovimento.matches) videoHome.play().catch(() => {}); else videoHome.pause();
  }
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
