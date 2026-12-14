/* =========================================================
   MENU A SANDWICH – SOLO TELEFONO (schermo stretto o telefono in orizzontale)
   Si usa sia in index.html (lo avvia mobile.js) sia in galleria.html (parte da solo).
   Cosa fa:
   • icona "sandwich" fissa in alto a sinistra (non c'è nella home);
   • appena si scorre compare una barra rosa a tutta larghezza dietro l'icona;
   • toccando l'icona si apre un pannello da sinistra con le voci del menu.
   Lo stile sta in css/mobile.css (sezione 8). Per aggiungere o togliere una voce: cambiare l'elenco VOCI qui sotto.
   ========================================================= */
(function () {
  'use strict';
  const TELEFONO = '(max-width: 767px), (max-width: 1000px) and (max-height: 500px)';
  const mq = window.matchMedia(TELEFONO);
  if (!mq.matches) return;                         // sul computer non fa niente

  /* Le voci del menu, nello stesso ordine della home. "pagina" è il nome della pagina (serve per la voce attiva). */
  const VOCI = [
    ['HOME', 'home'], ['BIOGRAFIA', 'biografia'], ['SPETTACOLI', 'spettacoli'],
    ['PROGETTI E FORMAT', 'progetti'], ['RASSEGNA STAMPA', 'rassegna'], ['GALLERIA', 'galleria'], ['CONTATTI', 'contatti']
  ];
  const INSTAGRAM = 'https://www.instagram.com/sofiazoli_/';

  const inGalleria = document.body.classList.contains('pagina-galleria');
  const menoMovimento = matchMedia('(prefers-reduced-motion: reduce)');
  const href = nome => nome === 'galleria' ? 'galleria.html' : (inGalleria ? 'index.html#' : '#') + nome;

  let nav, bottone, pannello, velo, sentinella, osservatore, aperto = false, yPrima = 0, fatto = false;
  let eraInerte = [];

  /* Icona Instagram: si copia da quella già presente nella pagina (nessun file in più) */
  function iconaInstagram() {
    const s = document.querySelector('a[href*="instagram.com"] svg');
    return s ? s.outerHTML.replace(/ class="[^"]*"/, '') : 'Instagram';
  }

  function costruisci(paginaCorrente) {
    nav = document.createElement('div');
    nav.id = 'm-nav'; nav.className = 'm-nav';
    const voci = VOCI.map(([et, n]) =>
      `<li><a href="${href(n)}"${n === paginaCorrente() ? ' aria-current="page"' : ''} data-voce="${n}">${et}</a></li>`).join('');
    nav.innerHTML =
      `<div class="m-barra-nav"><button type="button" class="m-sandwich" aria-label="Apri il menu" aria-expanded="false" aria-controls="m-pannello">
         <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g class="m-tre"><path d="M3 6.5h18M3 12h18M3 17.5h18"/></g><g class="m-x"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></g></svg></button></div>
       <div class="m-velo-menu" aria-hidden="true"></div>
       <nav class="m-pannello" id="m-pannello" aria-label="Menu principale"><ul>${voci}</ul>
         <a class="m-pannello-ig" href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="Profilo Instagram di Sofia Zoli">${iconaInstagram()}</a></nav>`;
    document.body.appendChild(nav);
    bottone = nav.querySelector('.m-sandwich');
    pannello = nav.querySelector('.m-pannello');
    velo = nav.querySelector('.m-velo-menu');
  }

  /* Segnaposto in cima alla pagina: finché si vede la barra non serve; appena esce (oltre ~20px) la barra compare.
     L'osservatore avvisa solo quando cambia lo stato: lavoro leggerissimo, e alla ricarica a metà pagina è subito giusto. */
  function osserva() {
    sentinella = document.createElement('div');
    sentinella.className = 'm-sentinella'; sentinella.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sentinella);
    osservatore = new IntersectionObserver(voci => {
      const inCima = voci[voci.length - 1].isIntersecting;
      nav.classList.toggle('m-scorri', !inCima);
    });
    osservatore.observe(sentinella);
  }

  /* Il resto della pagina diventa "inerte" mentre il menu è aperto: niente tasti, niente screen reader sotto */
  function inerte(si) {
    if (si) {
      eraInerte = [];
      [...document.body.children].forEach(el => {
        if (el === nav || el.tagName === 'SCRIPT' || el.tagName === 'DIALOG') return;
        eraInerte.push([el, el.inert]); el.inert = true;
      });
    } else { eraInerte.forEach(([el, v]) => { el.inert = v; }); eraInerte = []; }
  }

  function apri() {
    if (aperto) return;
    aperto = true;
    // blocca lo scorrimento senza far saltare la posizione: il corpo si "congela" dove sta
    yPrima = window.scrollY;
    document.body.style.cssText += `;position:fixed;top:${-yPrima}px;left:0;right:0;width:100%;`;
    nav.classList.add('m-aperto');
    bottone.setAttribute('aria-expanded', 'true'); bottone.setAttribute('aria-label', 'Chiudi il menu');
    inerte(true);
    const primo = pannello.querySelector('a');
    setTimeout(() => primo && primo.focus({ preventScroll: true }), 0);
  }

  function chiudi(riportaFocus) {
    if (!aperto) return;
    aperto = false;
    nav.classList.remove('m-aperto');
    bottone.setAttribute('aria-expanded', 'false'); bottone.setAttribute('aria-label', 'Apri il menu');
    inerte(false);
    document.body.style.position = document.body.style.top = document.body.style.left = document.body.style.right = document.body.style.width = '';
    window.scrollTo(0, yPrima);                      // stessa posizione di prima
    if (riportaFocus) bottone.focus({ preventScroll: true });
  }

  function collega() {
    bottone.addEventListener('click', () => (aperto ? chiudi(true) : apri()));
    velo.addEventListener('click', () => chiudi(true));
    document.addEventListener('keydown', e => {
      if (!aperto) return;
      if (e.key === 'Escape') { e.preventDefault(); chiudi(true); return; }
      if (e.key !== 'Tab') return;
      // la tastiera resta dentro: il bottone (X) e le voci del pannello
      const fuochi = [bottone, ...pannello.querySelectorAll('a')];
      const i = fuochi.indexOf(document.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); fuochi[fuochi.length - 1].focus(); }
      else if (!e.shiftKey && (i === fuochi.length - 1)) { e.preventDefault(); bottone.focus(); }
    });
    // toccare una voce: chiude il menu e lascia andare il link (la pagina cambia con la logica già esistente)
    pannello.addEventListener('click', e => {
      const a = e.target.closest('a[data-voce]');
      if (!a) return;
      if (window.MenuMobile && window.MenuMobile.allaVoce) window.MenuMobile.allaVoce(a.dataset.voce);   // sblocca il video nello stesso tocco
      chiudi(false);
    });
    // indietro del telefono o cambio pagina: il menu si chiude
    window.addEventListener('hashchange', () => { chiudi(false); aggiornaAttiva(); });
    // ruotando/ridimensionando oltre i 768px il menu si chiude senza lasciare stati sporchi
    mq.addEventListener('change', () => { if (!mq.matches) { chiudi(false); nav.remove(); sentinella.remove(); } });
  }

  function aggiornaAttiva() {
    const n = window.MenuMobile.pagina();
    pannello.querySelectorAll('a[data-voce]').forEach(a => {
      if (a.dataset.voce === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  window.MenuMobile = {
    VOCI,
    allaVoce: null,                                   // lo imposta mobile.js (sblocco video)
    pagina: () => inGalleria ? 'galleria' : (location.hash.slice(1) || 'home'),
    init() {
      if (fatto) return; fatto = true;
      costruisci(() => window.MenuMobile.pagina());
      osserva(); collega();
    }
  };
  if (inGalleria) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.MenuMobile.init); else window.MenuMobile.init();
  }
})();
