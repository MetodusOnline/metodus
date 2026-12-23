/* ============================================================
   ik.js – čárové ikony ovládání (9. 12. 2026).

   Akvarelové ikony (ikony.js) patří stránkám a předmětům. Ovládání – fáze
   lekce, tlačítka, stavy – má tuhle sadu jednoduchých obrysových ikon v barvě
   textu: vypadají stejně na každém zařízení a v každém motivu, což emoji neumí.

   MetodusIk.svg('tisk')                → řetězec <svg class="ik" …>
   MetodusIk.prvek('tisk')              → prvek <svg>
   MetodusIk.text(prvek, 'tisk', 'Vytisknout') → do prvku vloží ikonu a text
   <span data-ik="tisk"></span>         → doplní se sám

   Skript navíc projde ovládací prvky stránky a úvodní emoji, které má v MAPA,
   nahradí ikonou; z nadpisů a ze záložek režimů emoji odstraní. Stránky tak
   nemusí měnit texty tlačítek skládané ve skriptech. Emoji uvnitř úloh
   (možnosti odpovědí, obrázky) nechává být.

   Dělba práce se znaky.js (11. 12. 2026): akční emoji (🖨 💾 🔍 ⏭…) → čárová ikona tady,
   barevné puntíky u popisků (🔵 🟠 ⬛) → kreslená tečka tady, věcné emoji (💧 🪐 🧲) →
   akvarelová dlaždice ve znaky.js. Na pořadí skriptů nezáleží: když dlaždice přijde dřív
   a emoji patří sem, ikona ji vystřídá.

   Styl ikon (.ik) je v common.css. Načítá ho kostra.js; stránky mimo katalog
   a rozcestník si ho připojují samy: <script src="../ik.js"></script>.
   ============================================================ */
(function () {
  'use strict';
  if (window.MetodusIk) return;

  /* mřížka 24 × 24, jen tahy */
  const IKONY = {
    // fáze lekce a kostra
    vyuka: '<path d="M3 5.6c2.7-1.1 5.8-1 9 .9 3.2-1.9 6.3-2 9-.9v12.8c-2.7-1.1-5.8-1-9 .9-3.2-1.9-6.3-2-9-.9z"/><path d="M12 6.5v12.8"/>',
    ukazka: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M10.2 7.6v4.8l4.3-2.4z"/><path d="M12 16v4M8 20h8"/>',
    procvic: '<path d="M4 20l1.1-4.2L16.6 4.3a2.05 2.05 0 0 1 2.9 2.9L8 18.9z"/><path d="M14.6 6.3l2.9 2.9"/>',
    overse: '<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.8 2.8L16.2 9.4"/>',
    tahak: '<path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4.2L6 21V4a1 1 0 0 1 1-1z"/>',
    tema: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    cil: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    dal: '<path d="M9 6l6 6-6 6"/>',
    // běžné ovládání
    hrat: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    pauza: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
    otocit: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>',
    opakovani: '<path d="M4 11a8 8 0 0 1 14.3-4.3L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 13a8 8 0 0 1-14.3 4.3L4 15.5"/><path d="M4 20v-4.5h4.5"/>',
    michat: '<path d="M3 7h3.5c4.2 0 5.8 10 10 10H21"/><path d="M18 14l3 3-3 3"/><path d="M3 17h3.5c1.3 0 2.4-1 3.4-2.4M14.1 8.4C15 7.5 15.8 7 16.5 7H21"/><path d="M18 4l3 3-3 3"/>',
    kostka: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".9"/><circle cx="15" cy="15" r=".9"/><circle cx="12" cy="12" r=".9"/>',
    cas: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    zarovka: '<path d="M9 17.5h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.9 10.6c.6.6.9 1.3.9 2.4h6c0-1.1.3-1.8.9-2.4A6 6 0 0 0 12 3z"/>',
    otaznik: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8"/><path d="M12 16.6v.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.1"/>',
    oko: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    hledat: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    zvuk: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.8 7.8 0 0 1 0 11"/>',
    cela: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    krizek: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    sipka: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    zpet: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    // soubory a úpravy
    tisk: '<path d="M7 8V3h10v5"/><path d="M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7"/>',
    stahnout: '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 20h14"/>',
    nahrat: '<path d="M12 15V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M5 20h14"/>',
    ulozit: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    kopirovat: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    kos: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    guma: '<path d="M8.5 19.5l-5-5L13 5l6 6-8.5 8.5z"/><path d="M8.5 19.5H20"/><path d="M9 9l6 6"/>',
    soubor: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
    slozka: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    odkaz: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    stitek: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    fotak: '<path d="M4 8h3.5l1.5-2.5h6L16.5 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    nastaveni: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    // rozcestník a úvod
    karty: '<rect x="7" y="7" width="13" height="13" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
    sady: '<path d="M12 3l9 4.8-9 4.8-9-4.8z"/><path d="M3 12.4l9 4.8 9-4.8"/><path d="M3 17l9 4.8 9-4.8"/>',
    ucitel: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.2V16c2 2.2 10 2.2 12 0v-4.8"/><path d="M22 9v6"/>',
    osnova: '<path d="M9 4.5L3 6.5v13l6-2 6 2 6-2v-13l-6 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    ukazky: '<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/>',
    hvezda: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
    // simulace a nástroje (11. 12. 2026)
    bublina: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4.5 3.5V17H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
    cisla: '<path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16"/>',
    prvni: '<path d="M6 5v14"/><path d="M18 5.5l-9 6.5 9 6.5z"/>',
    posledni: '<path d="M18 5v14"/><path d="M6 5.5l9 6.5-9 6.5z"/>',
    znovu: '<path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/><path d="M16 5l4 4-4 4"/>',
    sikmo: '<path d="M7 17L17 7"/><path d="M9 7h8v8"/>',
    vlna: '<path d="M3 12c1.5-4.5 3-4.5 4.5 0s3 4.5 4.5 0 3-4.5 4.5 0 3 4.5 4.5 0"/>',
    vysec: '<path d="M12 12V3a9 9 0 1 1-7.79 4.5z"/>',
    kruh: '<circle cx="12" cy="12" r="8.5"/>',
    mrizka: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',
    jehlan: '<path d="M12 3.5L3.5 17l6.5 3.5 10.5-4z"/><path d="M12 3.5l-2 17"/>',
    paprsky: '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    jiskra: '<path d="M12 3c.6 4.6 2.4 8.4 9 9-6.6.6-8.4 4.4-9 9-.6-4.6-2.4-8.4-9-9 6.6-.6 8.4-4.4 9-9z"/>',
    rychle: '<path d="M5 6l6 6-6 6"/><path d="M13 6l6 6-6 6"/>',
    stetec: '<path d="M14.5 4.5l5 5L11 18l-5-5z"/><path d="M6 13c-2.5 1-3 3.5-3 7 3.5 0 6-.5 7-3"/>',
    historie: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/><path d="M12 8v4.5l3 1.8"/>',
  };

  function svg(nazev, trida) {
    return '<svg class="ik' + (trida ? ' ' + trida : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (IKONY[nazev] || '') + '</svg>';
  }
  function prvek(nazev, trida) {
    const s = document.createElement('span');
    s.innerHTML = svg(nazev, trida);
    return s.firstChild;
  }
  /* Obsah prvku = ikona + text (text se vkládá jako text, ne HTML). */
  function text(e, nazev, popis) {
    e.replaceChildren(prvek(nazev, 'ik-pred'), document.createTextNode(popis));
    return e;
  }

  /* ---- emoji → ikona u ovládání ------------------------------------------ */
  // klíč = emoji bez variačního znaku
  const MAPA = {
    '📖': 'vyuka', '📘': 'ukazka', '✏': 'procvic', '📌': 'tahak', '🧭': 'tema',
    '▶': 'hrat', '⏸': 'pauza', '⏹': 'stop', '🔄': 'otocit', '↺': 'otocit', '🔁': 'opakovani', '🔀': 'michat', '🎲': 'kostka',
    '⏱': 'cas', '🕐': 'cas', '💡': 'zarovka', '❓': 'otaznik', 'ℹ': 'info', '👁': 'oko', '🔍': 'hledat', '🔎': 'hledat',
    '🔊': 'zvuk', '⛶': 'cela', '✅': 'check', '✔': 'check', '❌': 'krizek', '➕': 'plus', '➖': 'minus', '◀': 'zpet', '↩': 'zpet',
    '🖨': 'tisk', '⬇': 'stahnout', '📤': 'stahnout', '⬆': 'nahrat', '📥': 'nahrat', '💾': 'ulozit', '📋': 'kopirovat',
    '🗑': 'kos', '🧹': 'guma', '🧽': 'guma', '📄': 'soubor', '📁': 'slozka', '🗂': 'sady', '🔗': 'odkaz', '🏷': 'stitek',
    '📷': 'fotak', '⚙': 'nastaveni',
    // simulace: nástroje a přepínače
    '🔢': 'cisla', '🆕': 'plus', '⏮': 'prvni', '⏭': 'posledni', '↪': 'znovu', '📂': 'slozka', '↗': 'sikmo', '⤴': 'sikmo',
    '〰': 'vlna', '🍰': 'vysec', '⭕': 'kruh', '🕸': 'mrizka', '🔻': 'jehlan', '✳': 'paprsky', '✨': 'jiskra', '🎛': 'nastaveni',
    '⏩': 'rychle', '🤷': 'otaznik', '🗒': 'soubor', '🅰': 'otaznik', '🖌': 'stetec',
    '🧑‍🏫': 'ucitel', '👩‍🏫': 'ucitel', '👨‍🏫': 'ucitel',
  };
  /* Barevné značky (🔵 sklon k₁, 🔴 Mars): emoji puntík má na každém zařízení jiný odstín,
     kreslená tečka je všude stejná. Jen u ovládání s textem – samotný puntík bývá obsah úlohy. */
  const BARVY = {
    '🔴': 'k#e0564f', '🟠': 'k#ef8f3a', '🟡': 'k#f0bd3d', '🟢': 'k#4caf7d', '🔵': 'k#4d8fe6', '🟣': 'k#9a6fd0', '🟤': 'k#9a6a44',
    '⚫': 'k#2f333b', '⚪': 'k#f3f2ee', '🖤': 'k#2f333b',
    '🟥': 'c#e0564f', '🟧': 'c#ef8f3a', '🟨': 'c#f0bd3d', '🟩': 'c#4caf7d', '🟦': 'c#4d8fe6', '🟪': 'c#9a6fd0', '🟫': 'c#9a6a44',
    '⬛': 'c#2f333b', '⬜': 'c#f3f2ee', '🔷': 'd#4d8fe6', '🔶': 'd#ef8f3a',
  };
  function barva(kod, trida) {
    const b = ' fill="' + kod.slice(1) + '" stroke="rgba(128,128,128,.7)" stroke-width="1.2"/>';
    const tvar = kod[0] === 'k' ? '<circle cx="12" cy="12" r="8"' + b
      : kod[0] === 'c' ? '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"' + b
      : '<path d="M12 3l9 9-9 9-9-9z"' + b;
    const s = document.createElement('span');
    s.innerHTML = '<svg class="ik ik-barva' + (trida ? ' ' + trida : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + tvar + '</svg>';
    return s.firstChild;
  }
  const CIL = { '🎯': 'cil' };
  const EMOJI = /^\s*((?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]\uFE0F?\u20E3|[\u{1F100}-\u{1F1E5}]|[◈↺⛶▦])(?:\uFE0F|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*)\s*/u;
  // ovládání: emoji z MAPA se nahradí ikonou, ostatní zůstanou
  const OVLADANI = 'button, summary, label, legend, th, [role="tab"], .tab, .btn, .odezva, a.odkaz, a.tlacitko, nav.jump a, .toolbar a, [data-ik-emoji]';
  // tady se emoji jen odstraní (nadpisy, záložky režimů)
  const BEZ = 'h1, h2, h3, .rezimy button, [data-bez-emoji]';
  // obsah úloh: možnosti odpovědí, nabídky a karty nesou emoji jako obrázek
  const NECHAT = '.moznosti, .nabidka, .porada, .obrazek, [data-emoji-nechat]';
  // .karta je i obyčejný panel simulace: tlačítko „🔊 Přehrát“ v něm je ovládání, karta jen s emoji je obrázek
  const KARTA = '.karta';

  /* První obsah prvku: textový uzel, nebo dlaždice ze znaky.js (span.znak-obal), která emoji už nahradila. */
  function prvniText(e) {
    for (let n = e.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) return n; }
      else if (n.nodeType === 1) {
        if (n.classList && n.classList.contains('znak-obal')) return n;
        if (n.namespaceURI !== 'http://www.w3.org/1999/xhtml' || n.tagName === 'IMG') return null;
        if (n.tagName === 'INPUT' || n.tagName === 'BR') continue;       // <label><input type="checkbox"> 🏷️ Popisky</label>
        return prvniText(n);
      }
    }
    return null;
  }
  function uprav(e, jenOdstranit, mapa, jenStextem) {
    const t = prvniText(e);
    if (!t) return;
    const dlazdice = t.nodeType === 1;                      // emoji už nahradila dlaždice
    const dalsi = dlazdice ? (t.nextSibling && t.nextSibling.nodeType === 3 ? t.nextSibling : null) : t;
    const m = dlazdice ? [t.textContent, t.textContent] : t.nodeValue.match(EMOJI);
    if (!m) return;
    const klic = m[1].replace(/\uFE0F/g, '');
    const zbytek = dlazdice ? (dalsi ? dalsi.nodeValue.replace(/^\s+/, '') : '') : t.nodeValue.slice(m[0].length);
    const maText = !!zbytek.trim() || (dlazdice && !!t.parentNode.textContent.replace(t.textContent, '').trim());
    const ikona = jenOdstranit ? '' : (mapa || MAPA)[klic];
    const tecka = !jenOdstranit && !mapa && !ikona && maText ? BARVY[klic] : '';
    if (!jenOdstranit && !ikona && !tecka) return;         // neznámé emoji na tlačítku je obsah, ne ovládání
    // samotné ➕ ➖ ✔ ❌ ⬆ ⬇ bez textu bývá obsah úlohy (početní operace, ano/ne, příkaz „nahoru“ pro robota), ne ovládání
    if (ikona && !maText && /^(plus|minus|check|krizek|nahrat|stahnout)$/.test(ikona)) return;
    if (jenStextem && !maText) return;                     // karta jen s emoji je obrázek
    if (!maText && !ikona) return;                         // nadpis jen z emoji nemazat
    const novy = ikona ? prvek(ikona, maText ? 'ik-pred' : '') : tecka ? barva(tecka, 'ik-pred') : null;
    if (dlazdice) {
      if (dalsi) dalsi.nodeValue = zbytek;
      if (novy) t.replaceWith(novy); else t.remove();
    } else {
      t.nodeValue = zbytek;
      if (novy) t.parentNode.insertBefore(novy, t);
    }
  }
  function projdi() {
    document.querySelectorAll('[data-ik]:empty').forEach(e => { e.innerHTML = svg(e.dataset.ik); });
    document.querySelectorAll('.cil b').forEach(e => uprav(e, false, CIL));          // „Po této lekci dokážu“ v rozepsaném cíli
    document.querySelectorAll(BEZ).forEach(e => { if (!e.closest(NECHAT) && !e.closest(KARTA)) uprav(e, true); });
    document.querySelectorAll(OVLADANI).forEach(e => { if (!e.matches(BEZ) && !e.closest(NECHAT)) uprav(e, false, null, !!e.closest(KARTA)); });
  }

  /* Po načtení a po změnách stránky; nejvýš pětkrát za sekundu, ať simulace,
     které přepisují texty každý snímek, nic nestojí. */
  let ceka = false, posledni = 0;
  function naplanuj() {
    if (ceka) return;
    ceka = true;
    const za = Math.max(0, 200 - (performance.now() - posledni));
    setTimeout(() => requestAnimationFrame(() => { ceka = false; posledni = performance.now(); projdi(); }), za);
  }
  /* Tlačítko, kterému skript právě přepsal popisek („⏸ Pauza“), se upraví hned, ještě před vykreslením.
     Čekat na projdi() by znamenalo, že se do té doby ukáže emoji – a kde se popisek přepisuje často, tlačítko bliká. */
  function hned(zaznamy) {
    const cile = new Set();
    for (const z of zaznamy) {
      const t = z.target.nodeType === 1 ? z.target : z.target.parentElement;
      const e = t && t.closest(OVLADANI + ', ' + BEZ);
      if (e) cile.add(e);
    }
    if (cile.size > 40) return;                            // hromadná přestavba stránky počká na projdi()
    cile.forEach(e => {
      if (e.closest(NECHAT)) return;
      const karta = !!e.closest(KARTA);
      if (e.matches(BEZ)) { if (!karta) uprav(e, true); } else uprav(e, false, null, karta);
    });
  }
  function start() {
    projdi();
    new MutationObserver(z => { hned(z); naplanuj(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.MetodusIk = { svg, prvek, text, IKONY, MAPA, BARVY, projdi };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
