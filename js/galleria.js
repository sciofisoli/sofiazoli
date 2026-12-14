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
