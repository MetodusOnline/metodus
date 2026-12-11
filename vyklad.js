/* ============================================================
   vyklad.js – chování společného výkladu a vedeného příkladu (22. 10. 2026).

   Značky ve stránce (vše statické HTML, žádná data v JS):

     <details class="vyklad" data-faze="vyuka">
       <summary>📖 Výklad: Název tématu</summary>
       <div class="obsah"> … odstavce, .vyklad-karty > .vyklad-karta, <aside class="zapamatuj"> … </div>
     </details>

     <details class="ukazka-kroky" data-faze="ukazka">
       <summary>📘 Ukázka: řešený příklad</summary>
       <div class="obsah">
         <p class="zadani-ukazky">Zadání…</p>
         <ol class="kroky"><li>krok 1</li><li>krok 2</li>…</ol>
         <p class="vysledek-ukazky">Výsledek…</p>
       </div>
     </details>

   Při první návštěvě lekce je výklad otevřený – lekce začíná vysvětlením, ne cvičením
   (9. 12. 2026). Jakmile žák lekci jednou viděl, je výklad příště sbalený a procvičování
   zůstane nahoře; seznam navštívených lekcí je v localStorage['metodus_vyklad_videno'].
   Ukázka je sbalená vždy. Obojí se otevře kliknutím na nadpis nebo volbou fáze v kostře
   (událost metodus:faze). Zadaná práce (?zadani=…) výklad neotvírá.
   Ukázka odkrývá kroky tlačítkem „Další krok →“ (nebo „Ukázat celé řešení“).
   ============================================================ */
(function () {
  'use strict';
  function pripravUkazku(blok) {
    const kroky = [...blok.querySelectorAll('ol.kroky > li')];
    const vysledek = blok.querySelector('.vysledek-ukazky');
    if (!kroky.length || blok.querySelector('.ovladani-kroku')) return;
    let ukazano = 0;
    const ovl = document.createElement('div');
    ovl.className = 'ovladani-kroku';
    const dalsi = document.createElement('button');
    dalsi.type = 'button'; dalsi.className = 'hlavni'; dalsi.textContent = 'Další krok →';
    const vse = document.createElement('button');
    vse.type = 'button'; vse.textContent = 'Ukázat celé řešení';
    const znovu = document.createElement('button');
    znovu.type = 'button'; znovu.textContent = 'Od začátku';
    const stav = document.createElement('span');
    stav.className = 'stav'; stav.setAttribute('aria-live', 'polite');
    ovl.append(dalsi, vse, znovu, stav);
    (vysledek || kroky[kroky.length - 1].parentElement).after(ovl);

    function vykresli(novy) {
      kroky.forEach((li, i) => {
        li.classList.toggle('skryty', i >= ukazano);
        li.classList.toggle('novy', i === novy);
      });
      const hotovo = ukazano >= kroky.length;
      if (vysledek) vysledek.classList.toggle('skryty', !hotovo);
      dalsi.disabled = hotovo; vse.disabled = hotovo; znovu.hidden = ukazano === 0;
      stav.textContent = hotovo ? 'Hotovo – teď to zkus sám v procvičování.' : `Krok ${ukazano} z ${kroky.length}`;
    }
    dalsi.addEventListener('click', () => { ukazano++; vykresli(ukazano - 1); });
    vse.addEventListener('click', () => { ukazano = kroky.length; vykresli(-1); });
    znovu.addEventListener('click', () => { ukazano = 0; vykresli(-1); dalsi.focus(); });
    vykresli(-1);
  }

  const KLIC = 'metodus_vyklad_videno';
  function otevriPoprve() {
    const vyklad = document.querySelector('details.vyklad');
    if (!vyklad || /[?&]zadani=/.test(location.search)) return;
    const stranka = location.pathname.split('/').pop();
    let videne = [];
    try { videne = JSON.parse(localStorage.getItem(KLIC)) || []; } catch { videne = []; }
    if (videne.includes(stranka)) return;
    vyklad.open = true;
    try { localStorage.setItem(KLIC, JSON.stringify([...videne, stranka].slice(-400))); } catch { /* bez úložiště se otevře pokaždé */ }
  }

  /* Široký displej: zavřený Výklad a Ukázka stojí vedle sebe v jednom řádku (ušetří řádek nad úlohou).
     Jakmile se jeden otevře, jdou zase pod sebe a otevřený má celou šířku. Rozhoduje skutečná šířka
     dvojice (od 760 px), ne okno – v úzkém sloupci a na telefonu zůstávají pod sebou. */
  function vedleSebe() {
    const v = document.querySelector('details.vyklad');
    const u = v && v.nextElementSibling;
    if (!v || !u || !u.matches('details.ukazka-kroky')) return;
    const par = document.createElement('div');
    par.className = 'vyklad-par';
    v.before(par);
    par.append(v, u);
    const stav = () => par.classList.toggle('vedle', par.offsetWidth >= 760 && !v.open && !u.open);
    v.addEventListener('toggle', stav);
    u.addEventListener('toggle', stav);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(stav).observe(par);
    stav();
  }

  function start() {
    otevriPoprve();
    vedleSebe();
    document.querySelectorAll('.ukazka-kroky').forEach(pripravUkazku);
    // volba fáze v kostře otevře odpovídající blok
    document.addEventListener('metodus:faze', e => {
      const id = e.detail && e.detail.id;
      const blok = id === 'vyuka' ? document.querySelector('details.vyklad')
        : id === 'ukazka' ? document.querySelector('details.ukazka-kroky') : null;
      if (blok) blok.open = true;
    });
    // Tisk lekce: zavřený výklad a ukázka by se nevytiskly, proto se na dobu tisku otevřou
    // (kromě tisku Taháku a pracovního listu – ten má vlastní blok, viz kostra.js).
    let predTiskem = [];
    window.addEventListener('beforeprint', () => {
      if (document.body.classList.contains('kostra-tiskne')) return;
      predTiskem = [...document.querySelectorAll('details.vyklad, details.ukazka-kroky')].filter(d => !d.open);
      predTiskem.forEach(d => { d.open = true; });
    });
    window.addEventListener('afterprint', () => { predTiskem.forEach(d => { d.open = false; }); predTiskem = []; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
