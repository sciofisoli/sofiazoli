# Sito di Sofia Zoli – come cambiare testi e foto

Per vedere il sito: doppio clic su `index.html`.
Per modificarlo: apri `index.html` con un editor di testo semplice
(Visual Studio Code va benissimo; con TextEdit usa prima Formato → Converti in formato Solo testo
e, nelle impostazioni, spunta "Mostra i file HTML come codice HTML").
Salva, poi ricarica la pagina nel browser. Conviene tenere una copia prima di ogni modifica.

Nel file ci sono commenti in italiano (tra `<!--` e `-->`) sopra le parti da cambiare.
Puoi cercarli con Cmd+F.

## Testi
I testi vengono dal documento Google "SITO WEB". Se cambiano lì, il sito **non** si aggiorna
da solo: vanno ricopiati in `index.html`.

- Cerca `TESTO BIOGRAFIA`, `TESTI DEGLI SPETTACOLI`, `Recensione`, `Poesia`,
  `TESTI DI PROGETTI`. Ogni capoverso sta tra `<p>` e `</p>`, `<h3>` è un sottotitolo,
  `<em>` è il corsivo.
- **Testo bianco sulla foto grande**: cerca `Testo bianco`. Ogni `<br>` è un "a capo".
- **Versi scritti a mano**: sono le immagini `assets/versi-1.png` e `versi-2.png`,
  ricavate dal wireframe.
- **Rassegna stampa**: cerca `ARTICOLI`. Ogni riga è un articolo: l'indirizzo è in `href="..."`,
  la scritta tra `>` e `</a>`. Per aggiungerne o toglierne serve anche spostare le sezioni sotto: chiedi.
- **Instagram**: icona nel menu e barra nei Contatti puntano già a https://www.instagram.com/sofiazoli_/

**Attenzione alla lunghezza:** su computer titoli, foto e fasce hanno posizioni fisse.
Se allunghi molto un testo, va a sovrapporsi alla sezione successiva: chiedi di fare spazio.

## Video della home
`assets/video-home.mp4` (1280 × 720, senza audio, circa 6 MB) gira in loop;
`assets/video-home.jpg` è l'immagine che si vede mentre il video si carica.
Il file originale (`video grande inizio.MP4`, 200 MB) è su Drive, non nella cartella del sito.

## Video TEDx (sezione Spettacoli)
`assets/video-tedx.mp4` (720 × 960, senza audio, circa 12 MB), ritagliato e stabilizzato
a partire dall'originale, che è su Drive.

`assets/video-eventi.mp4` (768 × 932, circa 4 MB) è il video all'aperto, sopra quello TEDx.

## Altri video (Spettacoli e Progetti)
`assets/video-spettacolo-1.mp4` (720 × 916, ritagliato e stabilizzato),
`assets/video-progetto-1.mp4` e `assets/video-progetto-2.mp4` (720 × 800).
Tutti senza audio, da 0,7 a 3 MB, con la rispettiva immagine di attesa `.jpg`.
Gli originali sono su Drive (`spettacoli_1`, `progetti_1`, `progetti_2`).

## Video della biografia
`assets/video-biografia-1.mp4` e `assets/video-biografia-2.mp4` (768 × 840, senza audio,
da 3 a 4 MB l'uno). Il secondo originale era ripreso di traverso: è stato raddrizzato.

## Rassegna stampa
Si vedono 7 articoli; le freccette mostrano gli altri 5. Ogni riga ha testata in grassetto,
titolo e data a destra. Per aggiungere un articolo copia una riga sotto il commento `ARTICOLI`
in `index.html`: le misure si aggiustano da sole. Accanto c'è il video
`assets/video-rassegna.mp4` (720 × 952, senza audio, circa 2 MB), con la sua immagine
`assets/video-rassegna.jpg`. L'originale è in `_archivio_non_pubblicare/originali_video/`.

## Colore
Tutti i video hanno la stessa correzione colore calda, ispirata al ritratto. La versione del sito
precedente (video e foto senza correzione) è in `_archivio_non_pubblicare/backup/backup_prima_del_colore`
(per tornare indietro col colore si ricopia solo la cartella `assets`).

## Galleria
Il tasto "Vedi le foto" apre `galleria.html`; "Indietro" riporta alla sezione Galleria.
Le foto sono `assets/galleria-1.jpg` … `galleria-8.jpg` (formato orizzontale 3:2).
Per aggiungerne una, in `galleria.html` copia un blocco `<figure> … </figure>` e cambia
nome del file, descrizione (`alt`) e didascalia.

## Foto
1. Metti la foto nella cartella `assets` (nomi senza spazi né accenti, es. `ritratto.jpg`).
2. In `index.html` cerca `FOTO` o `RITRATTO` e sostituisci la riga `<span>...</span>` con:

       <img src="assets/ritratto.jpg" alt="Ritratto di Sofia Zoli">

La foto riempie il riquadro e viene ritagliata al centro: le proporzioni consigliate sono
quelle scritte nel segnaposto (meglio al doppio o triplo dei pixel). Prima di caricarla
alleggeriscila: le foto originali pesano diversi MB e rallentano il sito.

Il **ritratto** è già inserito (`assets/ritratto.webp`, 540 × 912, circa 65 KB).

## Contatti
Sono la fascia finale: email, Instagram e la firma. Per cambiarli, in `index.html` cerca `CONTATTI:`
(con i due punti). L'indirizzo Instagram va cambiato anche nell'icona del menu.

## Menu
Quando si scorre, la barra in alto diventa più bassa e bianca: lo fa da sola.

## Curriculum
È `assets/curriculum.pdf`; il pulsante chiede conferma e poi lo scarica. Aprendo il sito con un
doppio clic alcuni browser aprono il PDF invece di scaricarlo: il download vale a sito pubblicato.

## Titoli, menu e pulsanti
Le scritte grandi sono allineate al millimetro: `--w` è la larghezza che devono occupare.
Se cambi una parola, cambia anche `--w` in proporzione (più lettere = numero più alto).

## Cose da sapere
- Colori: sono all'inizio di `css/style.css`.

## Quando ci sarà il dominio
Nel `<head>` di `index.html` e `galleria.html` c'è un commento "DA AGGIUNGERE QUANDO C'È IL DOMINIO".
Vanno aggiunte tre righe (con l'indirizzo vero al posto di `https://DOMINIO/`):
`<link rel="canonical" href="https://DOMINIO/">`, `<meta property="og:url" content="https://DOMINIO/">`
e `<meta property="og:image" content="https://DOMINIO/assets/anteprima.jpg">`
(per la galleria l'indirizzo della pagina è `https://DOMINIO/galleria.html`).
Poi si crea `sitemap.xml` e si aggiunge a `robots.txt` la riga `Sitemap: https://DOMINIO/sitemap.xml`.

## Altre pagine e funzioni
- `404.html`: pagina mostrata quando un indirizzo non esiste (funziona solo online, con il sito pubblicato).
- In galleria, il clic su una foto la ingrandisce (`js/galleria.js`); in fondo c'è la fascia dei contatti.
- La copertina ha un velo scuro leggero (`.copertina .foto::after` in `css/style.css`, `rgba(0,0,0,.22)`: più alto il numero, più scuro).
- Chi ha attivato "meno movimento" non vede video in movimento né scorrimento animato.
- La stampa usa lo stesso disegno a colonna del telefono.
- Su telefono compare una freccia "torna su" dopo un po' di scorrimento.
- Il "telefono" è: schermo largo meno di 768px, oppure telefono in orizzontale (alto meno di 500px e largo meno di 1000px). Le regole stanno in `css/style.css` (sezione 6) e in `js/script.js` (riga `piccolo`). Sopra questi limiti il disegno da computer è identico a prima.
- Su telefono i margini laterali sono la variabile `--lat` (20px, e in orizzontale la colonna si ferma a circa 640px per non avere righe troppo lunghe).
- Rapporti dei controlli: `_archivio_non_pubblicare/rapporti_e_note/` (il più recente è `rapporto_bug_e_mobile.md`).

## Cartella `_archivio_non_pubblicare/`
Contiene tutto ciò che NON serve al sito online: `backup/` (versioni precedenti), `originali_video/` (video grandi originali, anche 200 MB), `prompt/`, `rapporti_e_note/`, `riferimenti_e_wireframe/`, `materiali_di_lavoro/`.
**Non va pubblicata.** Prima di eliminarla assicurati di avere gli originali video anche altrove (Drive o disco esterno).
Per pubblicare si caricano solo: `index.html`, `galleria.html`, `404.html`, `css/`, `js/`, `assets/`, `favicon.svg`, `apple-touch-icon.png`, `robots.txt`.

<!-- prova di pubblicazione: 11 dicembre 2026 -->

## Versione telefono (larghezza sotto i 768 px)

Sul telefono il sito è una **versione separata**, costruita da `js/mobile.js` e disegnata da `css/mobile.css`. Il desktop (da 768 px in su) usa `js/script.js` e `css/style.css` e **non è cambiato**. Il telefono parte dalla **home con il menu**; ogni voce apre una pagina (`#home`, `#biografia`, `#spettacoli`, `#progetti`, `#rassegna`, `#contatti`) con una copertina a tutto schermo (video verticale + titolo + sottomenu) e il testo bianco sotto. "Galleria" apre direttamente `galleria.html`. Nelle pagine interne c'è l'icona **sandwich** (tre lineette) fissa in alto a sinistra, che apre il menu.

**Menu a sandwich (solo telefono):** il codice è in `js/menu-mobile.js` (stile: sezione 8 di `css/mobile.css`) e vale per tutte le pagine interne e per `galleria.html`; nella home non c'è. Per **aggiungere o togliere una voce** si cambia l'elenco `VOCI` all'inizio di `js/menu-mobile.js` (nome visibile + nome della pagina); la home usa lo stesso elenco. Per una voce nuova che non è una pagina di `index.html` va aggiunta anche in `href()` dello stesso file. Allo scorrimento compare una barra rosa fissa (56 px) dietro l'icona.

**Testi del telefono:** sono allineati a sinistra (non giustificati) e senza sillabazione automatica (`.m-contenuto p` in `css/mobile.css`).

**I testi non sono copiati:** il telefono legge i testi dalla pagina desktop (`index.html`). Se cambi un testo in `index.html`, cambia anche sul telefono.

- **Aggiungere un articolo in Rassegna stampa:** in `index.html`, dentro `#elenco-rassegna`, copiare un `<li>` esistente e cambiare testata, data, titolo e link. Vale per telefono e desktop (sul telefono i primi 7 si vedono subito, gli altri con la freccia).
- **Provare il telefono dal computer:** restringere la finestra sotto i 768 px, oppure aprire `index.html#spettacoli` (e simili).
- **Cambiare una foto o un video del desktop:** sostituire il file in `assets/` mantenendo lo stesso nome.

## Video e immagini del telefono (veloci)

Sul telefono si usano file leggeri, con il suffisso `-m2`. I file normali (desktop) non vanno toccati.

| Pagina | Video telefono | Immagine di attesa (uguale al primo fotogramma) |
|---|---|---|
| Home | `assets/video-home-m2.mp4` | `assets/video-home-m2.webp` |
| Biografia | `assets/video-biografia-1-m2.mp4` | `assets/video-biografia-1-m2.webp` |
| Spettacoli | `assets/video-eventi-m2.mp4` | `assets/video-eventi-m2.webp` |
| Progetti e format | `assets/video-progetto-1-m2.mp4` | `assets/video-progetto-1-m2.webp` |
| Rassegna stampa | `assets/video-rassegna-m2.mp4` | `assets/video-rassegna-m2.webp` |
| Contatti | `assets/video-tedx-m2.mp4` | `assets/video-tedx-m2.webp` |
| Foto galleria | `assets/galleria-N-m.webp` (800 px) | |

Quale video usa ogni pagina si cambia nell'elenco `COPERTINE` all'inizio di `js/mobile.js`. Tutta la logica di avvio dei video sta in **una sola funzione**, `video`, in `js/mobile.js` (sezione 5, commentata).

**Come sostituire un video del telefono** (serve `ffmpeg`; `NUOVO.mp4` è il video di partenza, `NOME` il nome sul sito, per esempio `biografia-1`). Il ritaglio `crop=...` va adattato: l'esempio ritaglia una striscia verticale 9:16 centrata. Dura 10-15 secondi, senza audio.
```
ffmpeg -ss 0 -t 12 -i NUOVO.mp4 -an -vf "crop=ih*9/16:ih,scale=540:960,fps=25" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 28 -maxrate 700k -bufsize 1400k -g 50 -movflags +faststart assets/video-NOME-m2.mp4
ffmpeg -i assets/video-NOME-m2.mp4 -frames:v 1 -c:v libwebp -quality 80 assets/video-NOME-m2.webp
```
Se sostituisci un file con lo **stesso nome**, i telefoni che hanno già visitato il sito possono tenere per un po' la copia vecchia: per forzare l'aggiornamento usa un nome nuovo (es. `-m3`) e cambia `-m2` in `js/mobile.js`.

**Come cambiare una foto della galleria:** sostituisci `galleria-N.jpg` (desktop) e crea `galleria-N-m.webp` larga 800 px:
```
ffmpeg -i assets/galleria-N.jpg -vf scale=800:-1 -c:v libwebp -quality 78 assets/galleria-N-m.webp
```

**Regole di funzionamento del telefono:** ogni pagina scarica il suo video solo quando viene aperta; gira un solo video alla volta; tutti i video partono sempre da soli e non hanno comandi per l'utente (nessun pulsante, nessun tocco che li fermi); se iPhone blocca l'avvio automatico (Risparmio energia) il primo tocco sullo schermo lo sblocca; nella pagina Spettacoli l'icona sotto il sottomenu porta al canale YouTube di Sofia (https://www.youtube.com/@sofiazoli_): il link è in `paginaSpettacoli` di `js/mobile.js`.
