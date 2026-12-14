/* =========================================================
   SOFIA ZOLI – VERSIONE TELEFONO
   Questo file gira SOLO sul telefono (schermo largo meno di 768px, oppure telefono in orizzontale).
   Il computer usa js/script.js. I due file non si toccano.

   Come funziona, in breve:
   1) I TESTI non sono scritti qui: si leggono da index.html (gli stessi del computer)
      e si "impaginano" in pagine adatte al telefono. Per cambiare un testo si cambia index.html
      e la modifica vale per tutti e due.
   2) Una pagina alla volta: Home, Biografia, Spettacoli, Progetti, Rassegna, Contatti.
      Quale pagina si vede lo decide l'indirizzo (#biografia, #spettacoli ...).
   3) I VIDEO: un solo video di copertina per pagina, gestito da UNA funzione (sezione 5).
   4) Le regole grafiche stanno in css/mobile.css.

   Indice:  1. Impostazioni   2. Lettura dei testi   3. Costruzione delle pagine
            4. Navigazione     5. Video              6. Comandi (sottomenu, curriculum, rassegna, play)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Impostazioni ---------- */

  const PAGINE = ['home', 'biografia', 'spettacoli', 'progetti', 'rassegna', 'contatti'];

  /* Video di copertina di ogni pagina.
     "file" è il nome dei file in assets/ (versione telefono: -m2.mp4 e -m2.webp, uguali al primo fotogramma).
     "come" = quale video del sito è: serve solo per leggerne la descrizione (aria-label).
     "pos" = quale parte dell'immagine tenere al centro (object-position). */
  const COPERTINE = {
    home:      { file: 'video-home',         come: 'video-home',         pos: '50% 50%' },
    biografia: { file: 'video-biografia-1',  come: 'video-biografia-1',  pos: '50% 50%' },
    spettacoli:{ file: 'video-eventi',       come: 'video-eventi',       pos: '30% 50%' },
    progetti:  { file: 'video-progetto-1',   come: 'video-progetto-1',   pos: '50% 50%' },
    rassegna:  { file: 'video-rassegna',     come: 'video-rassegna',     pos: '50% 50%' },
    contatti:  { file: 'video-tedx',         come: 'video-tedx',         pos: '75% 50%' }
  };

  /* Etichette dei sottomenu (dal wireframe). Ogni voce porta alla sua parte della pagina. */
  const SOTTOMENU = {
    biografia:  [['BIOGRAFIA', 'testo'], ['CURRICULUM SCARICABILE', 'curriculum']],
    spettacoli: [['L’ORA DEI CILIEGI', 'ciliegi'], ['SIAMO GENTE DI PROVINCIA CHE SOGNA IL MARE', 'mare'], ['IMPRONTE', 'impronte']],
    progetti:   [['BAR CROAZIA', 'p1'], ['IN BIANCO', 'p2'], ['RAW POETRY', 'p3'], ['TARALLUCCI&VINO', 'p4'], ['PROGETTO DI DIVULGAZIONE CULTURALE', 'p5']]
  };

  /* Le voci del menu della home sono le stesse del menu a sandwich (js/menu-mobile.js) */
  const MENU = window.MenuMobile.VOCI.map(([et, n]) => [et, n === 'galleria' ? 'galleria.html' : '#' + n]);

  const menoMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const connessione = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const iconaDa = s => { const e = q(s); return e ? e.outerHTML.replace(/ class="[^"]*"/, '') : ''; };

  /* ---------- 2. Lettura dei testi (dalla pagina del computer) ---------- */

  const sorgente = {
    presentazione: q('.presentazione'),
    biografia: q('.testo:not(.spettacoli):not(.progetti)'),
    spettacoli: q('.testo.spettacoli'),
    progetti: q('.testo.progetti'),
    articoli: qa('#elenco-rassegna > li'),
    email: q('.piede a[href^="mailto:"]'),
    instagram: q('.piede a[href*="instagram.com"]'),
    credito: q('.piede .credito'),
    domanda: document.getElementById('chiedi-curriculum')
  };
  const descrizioneVideo = file => {
    const v = q(`video[data-src$="${file}.mp4"]`);
    return v ? (v.getAttribute('aria-label') || '') : '';
  };
  /* Il testo scritto con i "a capo" (<br>) del computer scorre meglio senza: si trasformano in spazi. */
  const senzaACapo = html => html.replace(/<br\s*\/?>\s*/gi, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- 3. Costruzione delle pagine ---------- */

  const ICONE = {
    instagram: iconaDa('.barra-nav .instagram svg'),
    scarica: iconaDa('#curriculum svg'),
    freccette: iconaDa('#altri-articoli svg'),
    busta: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 5.5h17v13h-17z M3.5 6.5l8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="i-play" d="M10 8l6 4-6 4z" fill="currentColor"/><path class="i-pausa" d="M9.5 8v8M14.5 8v8" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
  };

  /* Il tag <video> si scrive TUTTO in una volta, con gli attributi dentro il codice (Safari li legge
     al momento dell'inserimento). "src" non c'è: lo assegna la sezione 5 solo quando serve. */
  function tagVideo(nome) {
    const c = COPERTINE[nome];
    const desc = descrizioneVideo(c.come);
    const poster = nome === 'home' ? ` poster="assets/${c.file}-m2.webp"` : '';
    const alt = desc ? `role="img" aria-label="${esc(desc)}"` : 'aria-hidden="true" tabindex="-1"';
    return `<video class="m-video" data-pagina="${nome}" muted playsinline webkit-playsinline loop autoplay preload="none"
      disablepictureinpicture disableremoteplayback${poster} ${alt} style="object-position:${c.pos}"></video>`;
  }

  /* Copertina: sfondo (video), velo scuro, titolo con linea e il suo sottomenu */
  function copertina(nome, titoloHtml, extra) {
    return `<header class="m-copertina">
      <div class="m-sfondo">${tagVideo(nome)}</div><div class="m-velo" aria-hidden="true"></div>
      ${titoloHtml}${extra || ''}
    </header>`;
  }
  function titolo(nome, righe) {
    return `<h2 class="m-titolo" id="m-t-${nome}" tabindex="-1"><span class="m-righe">${righe.map(r => `<span>${r}</span>`).join('')}</span><i class="m-linea" aria-hidden="true"></i></h2>`;
  }
  function sottomenu(nome) {
    return `<nav class="m-sottomenu" aria-label="Parti della pagina ${nome}"><ul>${SOTTOMENU[nome].map(([et, id]) =>
      `<li><a href="#m-${nome}-${id}" data-vai="m-${nome}-${id}"${id === 'curriculum' ? ' data-curriculum' : ''}>${et}</a></li>`).join('')}</ul></nav>`;
  }

  /* HOME: nome, menu, Instagram e testo di presentazione, tutti in una colonna */
  function paginaHome() {
    const menu = MENU.map(([et, h]) => `<li><a href="${h}"${h === '#home' ? ' aria-current="page"' : ''}>${et}</a></li>`).join('');
    const ig = sorgente.instagram ? sorgente.instagram.href : 'https://www.instagram.com/sofiazoli_/';
    return `<section class="m-pagina" data-pagina="home" id="m-home" aria-labelledby="m-t-home" hidden>
      <div class="m-copertina m-copertina-home">
        <div class="m-sfondo">${tagVideo('home')}</div><div class="m-velo" aria-hidden="true"></div>
        <h1 class="m-nome" id="m-t-home" tabindex="-1"><span>SOFIA</span><span>ZOLI</span></h1>
        <nav class="m-menu" aria-label="Menu principale"><ul>${menu}</ul>
          <a class="m-instagram" href="${esc(ig)}" target="_blank" rel="noopener" aria-label="Profilo Instagram di Sofia Zoli">${ICONE.instagram}</a>
        </nav>
        <p class="m-presentazione">${sorgente.presentazione ? senzaACapo(sorgente.presentazione.innerHTML) : ''}</p>
      </div></section>`;
  }

  /* BIOGRAFIA: testo (clone dei paragrafi) + pulsante curriculum */
  function paginaBiografia() {
    const testo = qa('p', sorgente.biografia).map(p => `<p>${senzaACapo(p.innerHTML)}</p>`).join('');
    return `<section class="m-pagina" data-pagina="biografia" id="m-biografia" aria-labelledby="m-t-biografia" hidden>
      ${copertina('biografia', titolo('biografia', ['BIOGRAFIA']), sottomenu('biografia'))}
      <div class="m-contenuto"><div class="m-blocco m-bio" id="m-biografia-testo">${testo}</div>
        <a class="m-pulsante" id="m-biografia-curriculum" href="assets/curriculum.pdf" download="Curriculum Sofia Zoli.pdf" data-curriculum>
          <span>CURRICULUM SCARICABILE</span>${ICONE.scarica}</a></div></section>`;
  }

  /* SPETTACOLI: tre parti. Ordine nel wireframe: presentazione, fonte, recensione, descrizione. */
  function paginaSpettacoli() {
    const s = sorgente.spettacoli;
    const el = sel => q(sel, s);
    const h = (e, cl) => e ? `<h3 class="m-sub${cl ? ' ' + cl : ''}">${e.innerHTML}</h3>` : '';
    const intro = s.querySelector('h3 + p');
    const firmaMab = s.querySelector('h3 + p + p.firma');
    const descr = el('p.descrizione');
    const recens = el('blockquote.fascia');
    const rec = recens ? qa('p', recens).map(p => `<p class="${p.classList.contains('firma') ? 'm-firma' : ''}">${senzaACapo(p.innerHTML)}</p>`).join('') : '';
    const rientro = el('.rientro');
    const mare = rientro.querySelector('h3.mare'), pMare = mare.nextElementSibling;
    const imp = rientro.querySelector('h3.impronte'), pImp = imp.nextElementSibling;
    const poesia = el('p.poesia'), fonte = el('p.fonte');
    const titoloCiliegi = s.querySelector('h3');
    return `<section class="m-pagina" data-pagina="spettacoli" id="m-spettacoli" aria-labelledby="m-t-spettacoli" hidden>
      ${copertina('spettacoli', titolo('spettacoli', ['SPETTACOLI']),
        sottomenu('spettacoli') + `<button class="m-play" type="button" aria-label="Avvia/ferma il video" aria-pressed="true">${ICONE.play}</button>`)}
      <div class="m-contenuto">
        <section class="m-parte" id="m-spettacoli-ciliegi">${h(titoloCiliegi)}
          <p class="m-corsivo">${senzaACapo(intro.innerHTML)}</p>
          <p class="m-firma">${firmaMab ? senzaACapo(firmaMab.innerHTML) : ''}</p>
          <blockquote class="m-recensione">${rec}</blockquote>
          <p>${senzaACapo(descr.innerHTML)}</p></section>
        <section class="m-parte" id="m-spettacoli-mare">${h(mare)}<p>${senzaACapo(pMare.innerHTML)}</p></section>
        <section class="m-parte" id="m-spettacoli-impronte">${h(imp)}<p>${senzaACapo(pImp.innerHTML)}</p>
          <p class="m-poesia">${poesia.innerHTML}</p><p class="m-firma m-fonte">${fonte ? senzaACapo(fonte.innerHTML) : ''}</p></section>
      </div></section>`;
  }

  /* PROGETTI E FORMAT: cinque parti (sottotitolo + testo) */
  function paginaProgetti() {
    const coppie = qa('h3', sorgente.progetti).map(h3 => [h3, h3.nextElementSibling]);
    const parti = coppie.map(([h3, p], i) =>
      `<section class="m-parte" id="m-progetti-p${i + 1}"><h3 class="m-sub">${h3.innerHTML}</h3><p>${senzaACapo(p.innerHTML)}</p></section>`).join('');
    return `<section class="m-pagina" data-pagina="progetti" id="m-progetti" aria-labelledby="m-t-progetti" hidden>
      ${copertina('progetti', titolo('progetti', ['PROGETTI', 'FORMAT']), sottomenu('progetti'))}
      <div class="m-contenuto">${parti}</div></section>`;
  }

  /* RASSEGNA STAMPA: ogni articolo è un link con barra rosa "TESTATA – data" e il titolo sotto */
  function paginaRassegna() {
    const voci = sorgente.articoli.map(li => {
      const a = q('a', li), st = q('strong', li), tm = q('time', li);
      const testata = st ? st.textContent.trim() : '';
      const span = q('span', a);
      const tit = span ? span.textContent.trim().slice(testata.length).replace(/^[\s,]+/, '') : '';
      return `<li${li.classList.contains('altro') ? ' class="m-altro"' : ''}><a class="m-articolo" href="${esc(a.getAttribute('href'))}" target="_blank" rel="noopener">
        <span class="m-barra"><strong>${esc(testata)}</strong><span aria-hidden="true"> – </span><time datetime="${esc(tm ? tm.getAttribute('datetime') : '')}">${esc(tm ? tm.textContent : '')}</time></span>
        <span class="m-anteprima">${esc(tit)}</span></a></li>`;
    }).join('');
    return `<section class="m-pagina" data-pagina="rassegna" id="m-rassegna" aria-labelledby="m-t-rassegna" hidden>
      ${copertina('rassegna', titolo('rassegna', ['RASSEGNA', 'STAMPA']))}
      <div class="m-contenuto"><ul class="m-elenco" id="m-elenco">${voci}</ul>
        <button class="m-freccette" type="button" id="m-altri" aria-expanded="false" aria-controls="m-elenco" aria-label="Mostra gli altri articoli">${ICONE.freccette}</button></div></section>`;
  }

  /* CONTATTI: copertina con il video TEDx, due righe di contatto, firma in fondo */
  function paginaContatti() {
    const mail = sorgente.email, ig = sorgente.instagram;
    const nomeIg = ig ? q('span', ig).textContent : 'sofiazoli_';
    return `<section class="m-pagina" data-pagina="contatti" id="m-contatti" aria-labelledby="m-t-contatti" hidden>
      ${copertina('contatti', titolo('contatti', ['CONTATTI']),
        `<ul class="m-contatti"><li><a href="${esc(mail.getAttribute('href'))}">${ICONE.busta}<span>${esc(mail.textContent)}</span></a></li>
          <li><a href="${esc(ig.href)}" target="_blank" rel="noopener" aria-label="Instagram: ${esc(nomeIg)}">${ICONE.instagram}<span>@${esc(nomeIg)}</span></a></li></ul>
         <p class="m-credito">${sorgente.credito ? esc(sorgente.credito.textContent) : ''}</p>`)}
    </section>`;
  }

  /* La pagina intera (il menu a sandwich lo aggiunge js/menu-mobile.js) */
  function costruisci() {
    const radice = document.createElement('div');
    radice.id = 'm';
    radice.innerHTML = `<a class="m-salta" href="#m-contenuto">Salta al contenuto</a>
      <main id="m-contenuto" tabindex="-1">${paginaHome()}${paginaBiografia()}${paginaSpettacoli()}${paginaProgetti()}${paginaRassegna()}${paginaContatti()}</main>`;
    document.body.appendChild(radice);
    return radice;
  }

  /* ---------- 4. Navigazione ---------- */

  let corrente = null;
  const paginaDaIndirizzo = () => { const n = location.hash.slice(1); return PAGINE.includes(n) ? n : 'home'; };

  function mostra(nome, primaVolta) {
    if (nome === corrente) return;
    const vecchia = corrente && q(`.m-pagina[data-pagina="${corrente}"]`);
    const nuova = q(`.m-pagina[data-pagina="${nome}"]`);
    if (vecchia) vecchia.hidden = true;
    nuova.hidden = false;
    corrente = nome;
    document.body.setAttribute('data-pagina', nome);
    // dissolvenza breve (assente con "Meno movimento")
    if (!primaVolta && !menoMovimento.matches) {
      nuova.classList.remove('m-entra'); void nuova.offsetWidth; nuova.classList.add('m-entra');
    }
    window.scrollTo(0, 0);
    // il focus passa al titolo della pagina (per chi usa lo screen reader o la tastiera)
    const t = q(`#m-t-${nome}`); if (t && !primaVolta) t.focus({ preventScroll: true });
    video.apri(nome);
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', () => mostra(paginaDaIndirizzo()));

  /* ---------- 5. Video: UN SOLO punto di controllo ----------
     Regole:
     • "src" non è nell'HTML: si assegna qui, e solo alla copertina della pagina aperta.
       Nessun byte di video delle altre pagine. Lasciando una pagina il suo video si svuota
       (pause, removeAttribute('src'), load).
     • La copertina della home parte dopo che la pagina è stata disegnata (non compete con testo e immagini).
     • play() si chiama solo quando il video ha dati (canplay) ed è visibile almeno al 25%.
       Se il browser rifiuta (iPhone in "Risparmio energia") non si riprova in ciclo:
       si aspetta un tocco dell'utente.
     • Il tocco su una voce di menu avvia il video della pagina di destinazione NELLO STESSO tocco
       (funziona anche in "Risparmio energia").
     • Con "Meno movimento", "Risparmio dati" o rete 2G: nessun video, resta l'immagine di attesa.
     • Pagina in secondo piano (visibilitychange): tutto in pausa; al ritorno riparte solo ciò che si vede.
     • Al massimo un video in riproduzione alla volta (durante il cambio pagina, il vecchio è già fermo). */
  const video = (() => {
    const stato = {};            // per ogni pagina: { el, visibile, rifiutato, fermatoDaUtente }
    let aperta = null, gestoFatto = false, osservatore;

    function inizia() {
      PAGINE.forEach(n => {
        const el = q(`.m-video[data-pagina="${n}"]`);
        stato[n] = { el, visibile: false, rifiutato: false, fermatoDaUtente: false };
        el.defaultMuted = true; el.muted = true; el.playsInline = true;
        el.addEventListener('canplay', esamina);
        el.addEventListener('playing', aggiornaComando);
        el.addEventListener('pause', aggiornaComando);
      });
      osservatore = new IntersectionObserver(voci => {
        voci.forEach(v => { stato[v.target.dataset.pagina].visibile = v.isIntersecting; });
        esamina();
      }, { threshold: [0, 0.25] });
      PAGINE.forEach(n => osservatore.observe(stato[n].el));
      // primo tocco dell'utente: riprova i video rifiutati, poi l'ascoltatore si toglie da solo
      ['touchend', 'pointerup', 'click', 'keydown'].forEach(t => window.addEventListener(t, dopoGesto, { passive: true, once: true }));
      document.addEventListener('visibilitychange', () => { if (document.hidden) pausaTutti(); else esamina(); });
      menoMovimento.addEventListener('change', () => { if (menoMovimento.matches) PAGINE.forEach(scarica); else esamina(); });
    }
    const consentiti = () => !(menoMovimento.matches || (connessione && (connessione.saveData || /^(slow-)?2g$/.test(connessione.effectiveType || ''))));

    function carica(n) {
      const s = stato[n], f = COPERTINE[n].file;
      if (!s.el.getAttribute('poster')) s.el.setAttribute('poster', `assets/${f}-m2.webp`);
      if (s.el.getAttribute('src')) return;
      s.el.preload = 'auto';
      s.el.setAttribute('src', `assets/${f}-m2.mp4`);
    }
    function scarica(n) {
      const el = stato[n].el;
      if (!el.getAttribute('src')) return;
      el.pause(); el.removeAttribute('src'); el.load();
    }
    function pausaTutti() { PAGINE.forEach(n => stato[n].el.pause()); }

    function avvia(n) {
      const s = stato[n], el = s.el;
      if (!el.paused || s.fermatoDaUtente) return;
      if (s.rifiutato && !gestoFatto) return;           // già rifiutato: si aspetta un tocco
      const p = el.play();
      if (p && p.catch) p.catch(e => { if (e && e.name === 'NotAllowedError') s.rifiutato = true; });
    }
    /* Guarda lo stato e decide: la pagina aperta carica e parte; le altre si fermano e si svuotano */
    function esamina() {
      if (document.hidden) return;
      PAGINE.forEach(n => {
        const s = stato[n];
        if (n !== aperta) { if (s.el.getAttribute('src')) scarica(n); return; }
        if (!consentiti() && !s.richiestoDaUtente) return;                 // resta l'immagine di attesa
        if (n === 'home' && !paginaDisegnata) return;
        carica(n);
        if (s.visibile && s.el.readyState >= 3) avvia(n); else if (!s.visibile && !s.el.paused) s.el.pause();
      });
    }
    function dopoGesto() {
      gestoFatto = true;
      PAGINE.forEach(n => { stato[n].rifiutato = false; });
      esamina();
    }
    let paginaDisegnata = false;
    function ready() { paginaDisegnata = true; esamina(); }

    function aggiornaComando() {
      const b = q('.m-play'); if (!b) return;
      const el = stato.spettacoli.el, inCorso = !el.paused;
      b.setAttribute('aria-pressed', String(inCorso));
      b.classList.toggle('m-in-corso', inCorso);
    }
    return {
      inizia, ready,
      apri(nome) { aperta = nome; esamina(); },
      /* Chiamata DENTRO il tocco sul menu: assegna il file e chiama play() subito, nello stesso evento */
      sblocca(nome) {
        if (!stato[nome] || !consentiti()) return;
        gestoFatto = true; stato[nome].rifiutato = false;
        carica(nome);
        stato[nome].el.play().catch(() => {});
      },
      /* Comando "play/stop" della pagina spettacoli: il video si avvia o si ferma per scelta dell'utente */
      alterna(nome) {
        const s = stato[nome];
        if (s.el.paused) { s.fermatoDaUtente = false; s.richiestoDaUtente = true; gestoFatto = true; s.rifiutato = false; carica(nome); s.el.play().catch(() => {}); }
        else { s.fermatoDaUtente = true; s.el.pause(); }
        aggiornaComando();
      }
    };
  })();

  /* ---------- 6. Comandi ---------- */

  function collega() {
    const radice = q('#m');

    // Voci di menu della home: il tocco sblocca il video della pagina di destinazione
    radice.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-vai')) return;
      const n = a.getAttribute('href').slice(1);
      if (PAGINE.includes(n)) video.sblocca(n);
    }, true);

    // Sottomenu: scorrimento morbido fino alla parte, senza cambiare indirizzo né pagina
    radice.addEventListener('click', e => {
      const a = e.target.closest('a[data-vai]');
      if (!a) return;
      e.preventDefault();
      if (a.hasAttribute('data-curriculum')) { apriCurriculum(); return; }
      const dest = document.getElementById(a.dataset.vai);
      if (dest) dest.scrollIntoView({ behavior: menoMovimento.matches ? 'auto' : 'smooth', block: 'start' });
    });

    // Curriculum: stessa finestra di conferma del sito
    const d = sorgente.domanda;
    function apriCurriculum() { if (d && d.showModal) d.showModal(); }
    q('#m-biografia-curriculum').addEventListener('click', e => { e.preventDefault(); apriCurriculum(); });
    if (d) {
      d.querySelector('button').addEventListener('click', () => d.close());
      d.querySelector('a').addEventListener('click', () => setTimeout(() => d.close(), 100));
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
    }

    // Rassegna: le freccette mostrano o nascondono gli articoli oltre i primi 7
    const fr = q('#m-altri'), el = q('#m-elenco');
    if (!qa('.m-altro', el).length) fr.hidden = true;
    fr.addEventListener('click', () => {
      const aperto = el.classList.toggle('m-tutti');
      fr.setAttribute('aria-expanded', String(aperto));
      fr.setAttribute('aria-label', aperto ? 'Nascondi gli altri articoli' : 'Mostra gli altri articoli');
    });

    // Spettacoli: comando che avvia o ferma il video di copertina
    q('.m-play').addEventListener('click', () => video.alterna('spettacoli'));
  }

  /* ---------- Avvio ---------- */
  function avvio() {
    costruisci();
    collega();
    window.MenuMobile.allaVoce = nome => video.sblocca(nome);   // il tocco sul menu avvia il video della pagina nello stesso tocco
    window.MenuMobile.init();
    video.inizia();
    mostra(paginaDaIndirizzo(), true);
    // il video della home parte dopo che la pagina è stata disegnata: due fotogrammi dopo
    requestAnimationFrame(() => requestAnimationFrame(video.ready));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvio); else avvio();
})();
