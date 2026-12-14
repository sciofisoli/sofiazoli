/* =========================================================
   SOFIA ZOLI – pagina galleria: clic su una foto per ingrandirla.
   Frecce o tasti ← → per scorrere, Esc o clic fuori per chiudere.
   ========================================================= */
const finestra = document.getElementById('grande');
const grande = finestra.querySelector('img');
const didascalia = finestra.querySelector('p');
const scatti = [...document.querySelectorAll('.scatto')];
let corrente = 0, partenza = null;

function mostra(i) {
  corrente = (i + scatti.length) % scatti.length;
  const foto = scatti[corrente].querySelector('img');
  grande.src = foto.currentSrc || foto.src;
  grande.alt = foto.alt;
  didascalia.innerHTML = scatti[corrente].querySelector('figcaption').innerHTML;
}
scatti.forEach((s, i) => s.querySelector('.apri').addEventListener('click', e => {
  partenza = e.currentTarget; mostra(i); finestra.showModal();
}));
finestra.querySelector('.chiudi-foto').addEventListener('click', () => finestra.close());
finestra.querySelector('.prec').addEventListener('click', () => mostra(corrente - 1));
finestra.querySelector('.succ').addEventListener('click', () => mostra(corrente + 1));
finestra.addEventListener('click', e => { if (e.target === finestra) finestra.close(); });
finestra.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') mostra(corrente - 1);
  if (e.key === 'ArrowRight') mostra(corrente + 1);
});
/* sul telefono: striscia a sinistra o a destra */
finestra.addEventListener('touchstart', e => { partenza = e.touches[0].clientX; }, { passive: true });
finestra.addEventListener('touchend', e => {
  const d = e.changedTouches[0].clientX - partenza;
  if (Math.abs(d) > 60) mostra(corrente + (d < 0 ? 1 : -1));
}, { passive: true });
finestra.addEventListener('close', () => { scatti[corrente].querySelector('.apri').focus(); });

/* ---------- Telefono ----------
   Sul telefono (schermo stretto, o telefono in orizzontale) il link per tornare indietro diventa
   il piccolo tasto "HOME" fisso in alto a destra, uguale a quello delle pagine interne del sito, e porta alla home.
   Sul computer resta "← INDIETRO" (torna alla sezione Galleria). Lo stile sta in css/mobile.css. */
(function () {
  const link = document.querySelector('.barra-galleria nav a');
  if (!link) return;
  const originale = link.innerHTML;
  const telefono = window.matchMedia('(max-width: 767px), (max-width: 1000px) and (max-height: 500px)');
  function aggiorna() {
    if (telefono.matches) { link.textContent = 'HOME'; link.setAttribute('href', 'index.html#home'); link.setAttribute('aria-label', 'Torna alla home'); }
    else { link.innerHTML = originale; link.setAttribute('href', 'index.html#galleria'); link.removeAttribute('aria-label'); }
  }
  aggiorna();
  telefono.addEventListener('change', aggiorna);
})();
