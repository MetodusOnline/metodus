/* ============================================================
   kostra.js – společná kostra každé výukové stránky.

   Stránka nemusí nic vypisovat sama: skript si najde svou položku
   v katalogu (apps.js) a vloží pod nadpis stránky
     • záhlaví lekce: ikona stránky, řádek předmět · okruh · ročník, nadpis
       a podtitul stránky (přestěhují se do záhlaví), cíl lekce z katalogu,
     • cestu fází  Výuka → Ukázka → Procvič → Ověř se  a stranou Tahák
       – jen ty, které stránka opravdu má (ikony z ik.js),
     • cestu rodiny témat (hlavní lekce, předchozí a další krok)
   a na konec stránky blok „Kam dál".

   Tělo stránky dostane třídu kostra-stranka a k ní kostra-lekce (běžná
   stránka v toku) nebo kostra-cela (aplikace na celou obrazovku, která má
   kostru jen jednořádkovou a nadpis si nechává ve své liště).

   Fáze se hledají v obsahu stránky. Stránka je může určit i výslovně
   atributem data-faze="vyuka|ukazka|procvic|tahak" na libovolném prvku.
   „Ověř se" staví krátký test z vlastních režimů stránky – stačí, že
   stránka odpovídá přes Uloha (uloha.js ohlašuje otázky a odpovědi),
   nebo sama zavolá Kostra.odpoved(spravne).

   Vkládá se do <head> jako <script src="../kostra.js" defer>. Styly
   (kostra.css) a případně katalog (apps.js) si načte sám.
   ============================================================ */
(function () {
  'use strict';
  const KOREN = new URL('.', document.currentScript.src);
  const SOUBOR = 'obsah/' + decodeURIComponent(location.pathname.split('/').pop() || '');
  const V_RAMU = window.self !== window.top;

  const FAZE = [
    { id: 'vyuka', ik: 'vyuka', emoji: '📖', nazev: 'Výuka' },
    { id: 'ukazka', ik: 'ukazka', emoji: '📘', nazev: 'Ukázka' },
    { id: 'procvic', ik: 'procvic', emoji: '✏️', nazev: 'Procvič' },
    { id: 'overse', ik: 'overse', emoji: '🎯', nazev: 'Ověř se' },
    { id: 'tahak', ik: 'tahak', emoji: '📌', nazev: 'Tahák' },
  ];
  const OVERENI_KLIC = 'metodus_overeni';
  const OTAZEK = 8;

  /* ---- načtení stylů a katalogu --------------------------------------- */
  function pripojStyl() {
    if (document.querySelector('link[data-kostra]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL('kostra.css', KOREN).href;
    l.dataset.kostra = '';
    document.head.appendChild(l);
  }

  function nactiKatalog() {
    if (typeof KATALOG_SEKCE !== 'undefined') return Promise.resolve();
    return new Promise((ok, chyba) => {
      const s = document.createElement('script');
      s.src = new URL('apps.js', KOREN).href;
      s.onload = ok;
      s.onerror = chyba;
      document.head.appendChild(s);
    });
  }

  // jemné barvy předmětů a vlastní ikony (barvy-predmetu.js, ikony.js) – stránky lekcí je samy nenačítají
  function nactiSkript(soubor, hotovo) {
    if (hotovo()) return Promise.resolve();
    return new Promise(ok => {
      const s = document.createElement('script');
      s.src = new URL(soubor, KOREN).href;
      s.onload = ok;
      s.onerror = ok;   // bez nich hlavička funguje dál
      document.head.appendChild(s);
    });
  }
  const nactiBarvy = () => nactiSkript('barvy-predmetu.js', () => window.MetodusBarvy);
  const nactiIkony = () => nactiSkript('ikony.js', () => window.MetodusIkony);
  const nactiIk = () => nactiSkript('ik.js', () => window.MetodusIk);
  const nactiZnaky = () => nactiSkript('znaky.js', () => window.MetodusZnaky);   // obrázky místo velkých emoji v úlohách

  /* ---- pomocné -------------------------------------------------------- */
  const el = (znacka, trida, text) => {
    const e = document.createElement(znacka);
    if (trida) e.className = trida;
    if (text != null) e.textContent = text;
    return e;
  };
  const vsechnyPolozky = () => KATALOG_SEKCE.flatMap(s => s.polozky.map(p => ({ ...p, sekce: s.nazev })));
  const najdi = soubor => vsechnyPolozky().find(p => p.soubor === soubor);
  const nazevBezIkony = n => n.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  /* Ikona ovládání a text vedle ní. Bez ik.js (selhalo načtení) zůstane náhradní emoji. */
  function sIkonou(e, ikona, text, emoji) {
    if (window.MetodusIk) MetodusIk.text(e, ikona, text);
    else e.textContent = (emoji ? emoji + ' ' : '') + text;
    return e;
  }

  function rocniky(r) {
    if (!r || !r.length) return '';
    const a = Math.min(...r), b = Math.max(...r);
    const souvisle = r.length === b - a + 1;
    if (a === b) return a + '. ročník';
    return souvisle ? `${a}.–${b}. ročník` : r.join('., ') + '. ročník';
  }

  /* Odkaz na jinou lekci: uvnitř rozcestníku ji otevře rozcestník (zůstane
     menu i adresa #obsah/…), samostatně otevřená stránka jde přímo. */
  function odkazNaLekci(soubor, text) {
    const a = el('a', 'kostra-lekce', text);
    a.href = new URL(soubor, KOREN).href;
    a.addEventListener('click', e => {
      if (!V_RAMU || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const cilovyPuvod = location.protocol === 'file:' ? '*' : location.origin;
      try { window.parent.postMessage({ otevri: soubor }, cilovyPuvod); }
      catch { location.href = a.href; }
    });
    return a;
  }

  function rolujNa(prvek) {
    if (!prvek) return;
    const plynule = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    prvek.scrollIntoView({ behavior: plynule ? 'smooth' : 'auto', block: 'start' });
    prvek.classList.remove('kostra-zvyrazni');
    void prvek.offsetWidth;
    prvek.classList.add('kostra-zvyrazni');
    setTimeout(() => prvek.classList.remove('kostra-zvyrazni'), 1600);
  }

  /* ---- rozpoznání fází na stránce ------------------------------------ */
  const mimoKostru = e => !e.closest('.kostra, .kostra-zapati, .kostra-dialog');
  const mimoUlohu = e => !e.closest('#plocha, .plocha, .odezva, #rezimy, .rezimy');

  function rezimoveTlacitko(rezim) {
    return document.querySelector(`#rezimy [data-rezim="${rezim}"], .rezimy [data-rezim="${rezim}"]`);
  }

  function najdiFaze() {
    const faze = {};
    const vyslovne = id => [...document.querySelectorAll(`[data-faze="${id}"]`)].filter(mimoKostru);

    // Tahák: výslovně označené, jinak pravidla a pomůcky mimo úlohu.
    let tahak = vyslovne('tahak');
    if (!tahak.length) {
      tahak = [...document.querySelectorAll('.pomucka, .napoveda, .pravidla, .tahak')]
        .filter(e => mimoKostru(e) && mimoUlohu(e) && e.textContent.trim().length > 20);
      tahak = tahak.filter(e => !tahak.some(j => j !== e && j.contains(e)));
    }
    if (tahak.length) faze.tahak = { prvky: tahak };

    // Výuka: výslovně označená, jinak výklad (pomůcka), jinak celý model
    // stránky bez procvičování (simulace, atlas, nástroj).
    let vyuka = vyslovne('vyuka');
    if (!vyuka.length && tahak.length) vyuka = [tahak[0]];
    if (vyuka.length) faze.vyuka = { cil: vyuka[0] };

    // Ukázka: vedená aktivita pilotů, nebo režim „ukázka".
    const ukazka = vyslovne('ukazka')[0] || document.getElementById('vedena-aktivita');
    const ukazkaRezim = document.querySelector('#rezimy [data-rezim="ukazka"], .rezimy [data-rezim="ukazka"]');
    if (ukazka) faze.ukazka = { cil: ukazka };
    else if (ukazkaRezim) faze.ukazka = { cil: ukazkaRezim.closest('#rezimy, .rezimy'), rezim: ukazkaRezim };

    // Procvič: úlohy, na které se odpovídá. Přepínače pohledů v simulacích
    // (.rezimy bez úloh) procvičováním nejsou – stránka bez uloha.js musí
    // procvičování označit výslovně (data-faze="procvic").
    const umiOdpovedi = typeof Uloha !== 'undefined' || !!document.querySelector('[data-kostra-odpovedi]');
    const procvic = vyslovne('procvic')[0] ||
      (umiOdpovedi && (document.querySelector('#rezimy, .rezimy') || document.querySelector('#plocha, .plocha') ||
        document.querySelector('[data-kostra-odpovedi]')));
    if (procvic) faze.procvic = { cil: procvic };

    // Ověř se: jen kde jde odpovědi sledovat (uloha.js, nebo stránka volá
    // Kostra.odpoved a má atribut data-kostra-odpovedi) a jsou na to úlohy.
    const bezOvereni = !!document.querySelector('[data-kostra-overeni="ne"]');
    if (procvic && umiOdpovedi && !bezOvereni && document.querySelector('#plocha, .plocha, [data-kostra-odpovedi]')) faze.overse = {};

    // Stránka bez procvičování (model, atlas, nástroj) má Výuku v celé ploše.
    if (!faze.vyuka && !faze.procvic) faze.vyuka = { cil: null };
    return faze;
  }

  /* Tisk obsahu dialogu (Tahák, pracovní list). Modální dialog leží v horní vrstvě a při tisku se
     delší obsah ořezával; proto se na dobu tisku opíše do obyčejného bloku na konci stránky. */
  function pripravTisk(dlg) {
    document.getElementById('kostraTisk')?.remove();
    const blok = el('div');
    blok.id = 'kostraTisk';
    blok.className = dlg.className.replace('kostra-dialog', 'kostra-tisk');
    /* Kopie obrázku se načítá znovu a tisk na ni nepočká (na papíře by bylo prázdné místo);
       do bloku proto jdou už načtené originály a po tisku se vrátí. */
    const vymeny = [];
    [...dlg.children].forEach(d => {
      if (d.matches('.kostra-dialog-tlacitka')) return;
      const kopie = d.cloneNode(true), obr = [...d.querySelectorAll('img')];
      kopie.querySelectorAll('img').forEach((k, i) => vymeny.push([obr[i], k]));
      blok.appendChild(kopie);
    });
    const prohod = (a, b) => { const misto = document.createComment(''); a.replaceWith(misto); b.replaceWith(a); misto.replaceWith(b); };
    vymeny.forEach(([o, k]) => prohod(o, k));
    blok.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    blok.querySelectorAll('details:not([open])').forEach(x => x.remove());   // sbalený slovníček by byl jen prázdný řádek
    document.body.appendChild(blok);
    document.body.classList.add('kostra-tiskne');
    // na papír ve světlém motivu – kresby v tmavém mají bílé čáry a na bílém papíře by nebyly vidět
    const koren = document.documentElement, motiv = koren.dataset.theme, ton = koren.dataset.tone;
    if (ton) koren.dataset.tone = 'light';
    koren.dataset.theme = 'light';
    const uklid = () => {
      if (koren.dataset.theme === 'light') {
        if (ton) koren.dataset.tone = ton;
        if (motiv) koren.dataset.theme = motiv; else delete koren.dataset.theme;
      }
      vymeny.forEach(([o, k]) => prohod(k, o));
      document.body.classList.remove('kostra-tiskne'); blok.remove(); window.removeEventListener('afterprint', uklid);
    };
    window.addEventListener('afterprint', uklid);
  }
  function tiskDialogu(dlg) { pripravTisk(dlg); window.print(); }
  /* Ctrl+P při otevřeném Taháku nebo listu: vytiskne se totéž co tlačítkem, ne oříznuté okno */
  window.addEventListener('beforeprint', () => {
    const dlg = document.querySelector('dialog.kostra-dialog[open]');
    if (dlg && !document.body.classList.contains('kostra-tiskne')) pripravTisk(dlg);
  });

  /* ---- Tahák ---------------------------------------------------------- */
  function otevriTahak(prvky, nadpis) {
    let dlg = document.querySelector('dialog.kostra-dialog');
    if (!dlg) {
      dlg = el('dialog', 'kostra-dialog');
      dlg.setAttribute('aria-labelledby', 'kostraTahakNadpis');
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => document.body.classList.remove('kostra-tisk-tahaku'));
    }
    dlg.replaceChildren();
    const h = sIkonou(el('h2'), 'tahak', 'Tahák · ' + nadpis, '📌');
    h.id = 'kostraTahakNadpis';
    const obsah = el('div', 'kostra-tahak-obsah');
    prvky.forEach(p => {
      const kopie = p.cloneNode(true);
      kopie.removeAttribute('id');
      kopie.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      kopie.querySelectorAll('.sviti').forEach(x => x.classList.remove('sviti'));
      kopie.querySelectorAll('details').forEach(d => { d.open = true; });
      if (kopie.tagName === 'DETAILS') kopie.open = true;
      kopie.hidden = false;
      obsah.appendChild(kopie);
    });
    const tlacitka = el('div', 'kostra-dialog-tlacitka');
    const tisk = sIkonou(el('button'), 'tisk', 'Vytisknout', '🖨️');
    tisk.type = 'button';
    tisk.addEventListener('click', () => tiskDialogu(dlg));
    const zavrit = el('button', 'hlavni', 'Zavřít');
    zavrit.type = 'button';
    zavrit.addEventListener('click', () => dlg.close());
    tlacitka.append(tisk, zavrit);
    dlg.append(h, obsah, tlacitka);
    dlg.showModal();
    zavrit.focus();
  }

  /* ---- Ověř se -------------------------------------------------------- */
  const Overeni = (function () {
    let beh = null;   // { rezimy, otazky:[{rezim, ok}], cekaNaRotaci, aktivni, pruh, pocet, zadani }

    function rezimy() {
      return [...document.querySelectorAll('#rezimy [data-rezim], .rezimy [data-rezim]')]
        .filter(b => b.dataset.rezim !== 'ukazka' && !b.disabled && b.offsetParent !== null);
    }
    // Stránka s vlastní oblastí odpovědí (data-kostra-odpovedi) ji má přednost
    // před .plocha – simulace tak nazývají plochu s plátnem, ne úlohy.
    const plocha = () => document.querySelector('[data-kostra-odpovedi]') || document.querySelector('#plocha, .plocha');
    const maUlohu = () => {
      const p = plocha();
      return !!(p && p.querySelector('.moznosti button, input:not([type=hidden]):not([type=checkbox]), select, [data-klic], textarea'));
    };
    const snimek = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const aktivniRezim = () => document.querySelector('#rezimy .active, .rezimy .active')?.dataset.rezim || '';
    const popisRezimu = r => {
      const b = rezimoveTlacitko(r);
      return b ? b.textContent.trim() : 'procvičování';
    };

    /* Které režimy jsou úlohy: každý se krátce zapne a ověří se, že na ploše
       vznikla otázka s odpovědí. Režimy typu přehled nebo kalkulačka odpadnou. */
    async function testovatelneRezimy() {
      const vsechny = rezimy().filter(b => !b.dataset.faze || b.dataset.faze === 'procvic');
      if (!vsechny.length) return maUlohu() ? [''] : [];
      const puvodni = aktivniRezim();
      const ok = [];
      let otazka = false;
      const hlidej = () => { otazka = true; };
      document.addEventListener('metodus:otazka', hlidej);
      for (const b of vsechny) {
        otazka = false;
        b.click();
        await snimek();
        if (otazka || plocha()?.querySelector('.moznosti button')) ok.push(b.dataset.rezim);
      }
      document.removeEventListener('metodus:otazka', hlidej);
      const zpet = rezimoveTlacitko(puvodni);
      if (zpet) zpet.click();
      return ok;
    }

    function zamichej(p) {
      const a = [...p];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function planRezimu(ok, pocet) {
      // Rovnoměrně napříč režimy, v náhodném pořadí.
      const plan = [];
      while (plan.length < pocet) plan.push(...zamichej(ok));
      return plan.slice(0, pocet);
    }

    function zapniRezim(r) {
      if (!r) return;
      const b = rezimoveTlacitko(r);
      if (b && aktivniRezim() !== r) b.click();
      else if (b && !maUlohu()) b.click();
    }

    function vykresliPruh() {
      if (!beh) return;
      const hotovo = beh.otazky.length;
      const N = beh.pocet, co = beh.zadani ? 'Zadaná práce' : 'Ověř se';
      sIkonou(beh.stav, 'overse', hotovo < N
        ? `${co} · otázka ${Math.min(hotovo + 1, N)} z ${N} · bez nápovědy`
        : `${co} · všech ${N} otázek zodpovězeno`, '🎯');
      beh.body.replaceChildren(...beh.plan.map((r, i) => {
        const t = el('span', 'kostra-bod');
        const o = beh.otazky[i];
        if (o) t.classList.add(o.ok ? 'ok' : 'chyba');
        else if (i === hotovo) t.classList.add('ted');
        t.title = o ? (o.ok ? 'správně napoprvé' : 'chyba') : '';
        return t;
      }));
    }

    /* volby.zadani = { rezim, pocet } – práce zadaná učitelem odkazem (?zadani=rezim.pocet):
       jen zvolený režim a zvolený počet otázek, jinak stejná pravidla jako Ověř se. */
    async function spust(volby) {
      if (beh) return;
      const zadani = (volby && volby.zadani) || null;
      const tlac = document.querySelector('.kostra-faze [data-faze="overse"]');
      let ok = await testovatelneRezimy();
      if (zadani && zadani.rezim && ok.includes(zadani.rezim)) ok = [zadani.rezim];
      if (!ok.length) {
        hlaseni('Tahle stránka zatím nemá úlohy, ze kterých by se dalo sestavit ověření.');
        return;
      }
      const pruh = el('div', 'kostra-overeni');
      pruh.setAttribute('role', 'region');
      pruh.setAttribute('aria-label', 'Ověř se');
      const stav = el('p', 'kostra-overeni-stav');
      stav.setAttribute('aria-live', 'polite');
      const body = el('div', 'kostra-body');
      body.setAttribute('aria-hidden', 'true');
      const konec = el('button', null, 'Ukončit ověřování');
      konec.type = 'button';
      konec.addEventListener('click', () => ukonci(true));
      pruh.append(stav, body, konec);
      // .rezimy bez tlačítek data-rezim je navigace stránky, ne režimy úloh
      const cil = (document.querySelector('#rezimy [data-rezim], .rezimy [data-rezim]') && document.querySelector('#rezimy, .rezimy')) || plocha();
      cil.parentElement.insertBefore(pruh, cil);
      const pocet = zadani ? zadani.pocet : OTAZEK;
      beh = { ok, plan: planRezimu(ok, pocet), otazky: [], pruh, stav, body, videne: new WeakSet(), cekaNaRotaci: false, tlac, pocet, zadani, start: Date.now() };
      document.body.classList.add('kostra-overuje');
      tlac?.setAttribute('aria-pressed', 'true');
      vykresliPruh();
      zapniRezim(beh.plan[0]);
      rolujNa(pruh);
    }

    function zaznamenej(detail) {
      if (!beh || !detail.prvniPokus || beh.otazky.length >= beh.pocet) return;
      if (detail.stav) {
        if (beh.videne.has(detail.stav)) return;
        beh.videne.add(detail.stav);
      }
      beh.otazky.push({ rezim: aktivniRezim() || beh.plan[beh.otazky.length], ok: detail.spravne });
      vykresliPruh();
      if (beh.otazky.length >= beh.pocet) {
        // Po poslední otázce ještě chvíli, ať žák uvidí zpětnou vazbu.
        if (detail.spravne) setTimeout(vysledek, 1100);
        else beh.cekaNaOpravu = true;
      } else {
        beh.cekaNaRotaci = true;
      }
    }

    function poOdpovedi(detail) {
      if (!beh) return;
      zaznamenej(detail);
      if (beh && beh.cekaNaOpravu && detail.spravne) { beh.cekaNaOpravu = false; setTimeout(vysledek, 1100); }
    }

    /* Stránka po odpovědi sama připraví další otázku ve stejném režimu.
       Když má další otázka patřit jinému režimu, přepne se sem. */
    function poNoveOtazce() {
      if (!beh) return;
      // poslední otázka byla chybně a stránka už jde dál (bez opravy) → výsledek
      if (beh.cekaNaOpravu) { beh.cekaNaOpravu = false; setTimeout(vysledek, 0); return; }
      if (!beh.cekaNaRotaci) return;
      beh.cekaNaRotaci = false;
      const dalsi = beh.plan[beh.otazky.length];
      if (dalsi && dalsi !== aktivniRezim()) setTimeout(() => zapniRezim(dalsi), 0);
    }

    function ulozVysledek(v) {
      try {
        const data = JSON.parse(localStorage.getItem(OVERENI_KLIC) || '{}');
        const soubor = SOUBOR.replace(/^obsah\//, '');
        const seznam = Array.isArray(data[soubor]) ? data[soubor] : [];
        seznam.push(v);
        data[soubor] = seznam.slice(-5);
        localStorage.setItem(OVERENI_KLIC, JSON.stringify(data));
      } catch { /* bez úložiště se výsledek jen zobrazí */ }
    }

    function vysledek() {
      if (!beh) return;
      const { otazky, pruh, zadani, start } = beh;
      const spravne = otazky.filter(o => o.ok).length;
      const chybne = {};
      otazky.filter(o => !o.ok).forEach(o => { chybne[o.rezim] = (chybne[o.rezim] || 0) + 1; });
      const d = new Date();
      ulozVysledek({
        datum: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        spravne, celkem: otazky.length, chyby: chybne, ...(zadani ? { zadani: zadani.kod } : {}),
      });
      ukonci(false);
      const karta = el('section', 'kostra-vysledek');
      karta.setAttribute('aria-label', 'Výsledek ověření');
      karta.append(sIkonou(el('h2'), 'overse', `Správně napoprvé ${spravne} z ${otazky.length}`, '🎯'));
      karta.append(el('p', null, spravne === otazky.length
        ? 'Všechno napoprvé. Můžeš pokračovat další lekcí.'
        : 'Chyby nevadí – ukazují, co si ještě zopakovat. Počítá se jen první odpověď u každé otázky.'));
      if (zadani) karta.append(sestavDoklad(zadani, spravne, otazky.length, start, d));
      if (Object.keys(chybne).length) {
        const p = el('p', 'kostra-zopakuj', 'Zopakuj si: ');
        Object.entries(chybne).forEach(([r, n]) => {
          const b = el('button', null, `${popisRezimu(r)} (${n}×)`);
          b.type = 'button';
          b.addEventListener('click', () => { karta.remove(); zapniRezim(r); rolujNa(rezimoveTlacitko(r) || plocha()); });
          p.append(b);
        });
        karta.append(p);
      }
      const znovu = sIkonou(el('button', 'hlavni'), 'otocit', 'Nové ověření', '🔄');
      znovu.type = 'button';
      znovu.addEventListener('click', () => { karta.remove(); spust(zadani ? { zadani } : null); });
      if (zadani) sIkonou(znovu, 'otocit', 'Zkusit znovu', '🔄');
      const zavri = el('button', null, 'Zavřít');
      zavri.type = 'button';
      zavri.addEventListener('click', () => karta.remove());
      const radek = el('div', 'kostra-dialog-tlacitka');
      radek.append(znovu, zavri);
      karta.append(radek);
      pruh.replaceWith(karta);
      aktualizujNaposledy();
      karta.querySelector('h2').tabIndex = -1;
      karta.querySelector('h2').focus();
    }

    /* Doklad o zadané práci: co bylo zadáno, výsledek, čas. Žák ho ukáže na obrazovce,
       vyfotí nebo vytiskne – web nic nikam neposílá. */
    function sestavDoklad(zadani, spravne, celkem, start, d) {
      const box = el('div', 'kostra-doklad');
      const s = Math.max(1, Math.round((Date.now() - start) / 1000));
      const cas = s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;
      const dva = n => String(n).padStart(2, '0');
      const radek = (popis, hodnota) => { const p = el('p'); p.append(el('span', null, popis), el('b', null, hodnota)); box.append(p); };
      radek('Lekce', document.querySelector('.kostra-titul h1')?.textContent.trim() || document.title);
      radek('Zadání', `${zadani.rezim ? popisRezimu(zadani.rezim) : 'všechny režimy'} · ${celkem} otázek`);
      radek('Výsledek', `${spravne} z ${celkem} správně napoprvé`);
      radek('Čas', cas);
      radek('Dokončeno', `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()} v ${d.getHours()}:${dva(d.getMinutes())}`);
      const jm = el('label', 'kostra-doklad-jmeno');
      const pole = el('input');
      pole.type = 'text'; pole.maxLength = 40; pole.autocomplete = 'off'; pole.placeholder = 'nepovinné';
      jm.append(el('span', null, 'Jméno'), pole);
      box.append(jm, el('p', 'kostra-doklad-pozn', 'Výsledek ukaž učiteli na obrazovce, nebo ho vyfoť. Jméno ani výsledek se nikam neposílají.'));
      return box;
    }

    function ukonci(odebratPruh) {
      if (!beh) return;
      if (odebratPruh) beh.pruh.remove();
      beh.tlac?.setAttribute('aria-pressed', 'false');
      beh = null;
      document.body.classList.remove('kostra-overuje');
    }

    /* ---- Pracovní list z lekce ------------------------------------------
       Opíše z plochy N úloh zvoleného režimu do podoby pro papír. Správnou odpověď zná jen u úloh
       s výběrem (Uloha.vyber ji posílá v události metodus:otazka); u psaných odpovědí řešení chybí. */
    function opisUlohy(p) {
      const k = p.cloneNode(true);
      const platna = p.querySelectorAll('canvas');
      k.querySelectorAll('canvas').forEach((c, i) => {
        try { const im = new Image(); im.src = platna[i].toDataURL('image/png'); im.alt = ''; im.style.maxWidth = '100%'; c.replaceWith(im); }
        catch { c.remove(); }
      });
      k.querySelectorAll('script, style, audio, video, .odezva, [role="status"], [hidden]').forEach(x => x.remove());
      k.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
      k.querySelectorAll('.moznosti').forEach(m => {
        const ol = el('ol', 'kostra-list-moznosti');
        m.querySelectorAll('button').forEach(b => { const li = el('li'); li.innerHTML = b.innerHTML; ol.appendChild(li); });
        m.replaceWith(ol);
      });
      // pole na jedno dvě písmena (doplňování do slov) dostane krátkou linku, pole na celý text linku přes řádek
      k.querySelectorAll('input:not([type=checkbox]):not([type=radio]), textarea, select').forEach(i =>
        i.replaceWith(el('span', 'kostra-list-linka' + (i.tagName === 'TEXTAREA' ? ' dlouha' : i.maxLength > 0 && i.maxLength <= 2 ? ' pismeno' : ''))));
      k.querySelectorAll('progress, .pruh').forEach(x => { if (!x.textContent.trim()) x.remove(); });   // ukazatel postupu série
      k.querySelectorAll('button').forEach(b => {
        const t = b.textContent.trim();
        if (!t || /přehr|poslech|znovu|nápověd|ukázat|zkontrol|ověřit|potvrd|hotovo/i.test(t)) return b.remove();
        const s = el('span', 'kostra-list-volba');
        s.innerHTML = b.innerHTML;
        b.replaceWith(s);
      });
      k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      k.querySelectorAll('[tabindex], [contenteditable]').forEach(x => { x.removeAttribute('tabindex'); x.removeAttribute('contenteditable'); });
      k.removeAttribute('id');
      k.hidden = false;          // otázky k modelu bývají ve skryté záložce
      k.className = 'kostra-list-uloha ' + (p.className || '');
      return k;
    }

    /* krátký otisk řetězce (djb2) – stačí na poznání, že dvě kresby jsou stejné */
    function otisk(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + s.length; }

    async function sadaUloh(rezim, pocet) {
      if (beh) return null;
      let ok = await testovatelneRezimy();
      if (rezim && ok.includes(rezim)) ok = [rezim];
      if (!ok.length) return null;
      const puvodni = aktivniRezim();
      const ulohy = [], videne = new Set(), podklady = new Map();
      let reseni = null;
      const hlidej = e => { if (e.detail && e.detail.reseni != null) reseni = e.detail.reseni; };
      document.addEventListener('metodus:otazka', hlidej);
      document.addEventListener('metodus:reseni', hlidej);   // stránky s vlastními možnostmi: Uloha.reseni(…)
      const plan = planRezimu(ok, pocet), bezUloh = new Set();
      for (let k = 0; k < plan.length; k++) {
        let r = plan[k];
        if (bezUloh.has(r)) {                       // režim se ukázal jako série se spouštěním – vzít místo něj jiný
          const jine = ok.filter(x => !bezUloh.has(x));
          if (!jine.length) break;
          r = jine[Math.floor(Math.random() * jine.length)];
        }
        for (let pokus = 0; pokus < 6; pokus++) {
          reseni = null;
          const b = rezimoveTlacitko(r), dalsi = document.getElementById('btnDalsi');
          if (b && (pokus === 0 || !dalsi)) b.click(); else if (dalsi) dalsi.click();
          else document.dispatchEvent(new CustomEvent('metodus:dalsi'));   // stránka bez režimů a bez tlačítka Další (otázky k modelu, badani.js) položí novou otázku sama
          await snimek();
          const p = plocha();
          if (!p) break;
          // úvodní obrazovka série („Spustit sérii“, „Spustit diktát“) není úloha a na papír nepatří
          let p2 = p;
          if ([...p.querySelectorAll('button')].some(x => /^[^\p{L}]*(Spustit|Začít|Start)(\s|$)/u.test(x.textContent.trim()))) {
            // stránka může spouštěcí tlačítko označit data-kostra-start: pak se série spustí a na list jde její první úloha
            const start = p.querySelector('button[data-kostra-start]');
            if (start) { start.click(); await snimek(); p2 = plocha(); }
            if (!start || !p2 || p2.querySelector('button[data-kostra-start]')) { bezUloh.add(r); k--; break; }
          }
          const kopie = opisUlohy(p2);
          // stejné zadání s jinou nabídkou je pořád táž úloha – porovnává se text bez možností
          const bezMoznosti = kopie.cloneNode(true);
          bezMoznosti.querySelectorAll('.kostra-list-moznosti').forEach(x => x.remove());
          const text = (bezMoznosti.textContent.replace(/\s+/g, ' ').trim() || kopie.textContent.replace(/\s+/g, ' ').trim());
          // úlohy s obrázkem mívají stejný text a liší se kresbou („Jaký je to úhel?“) – do klíče patří i otisk kresby
          const kresba = [...bezMoznosti.querySelectorAll('svg, img')].map(x => otisk(x.tagName === 'IMG' ? x.src : x.outerHTML)).join(',');
          // v režimech „Která je správně?“ nebo „Najdi vetřelce“ je zadání pořád stejné a mění se jen nabídka – rozliší je správná odpověď
          const klic = text + '|' + kresba + '|' + (reseni ?? '');
          if ((!text && !kresba) || videne.has(klic)) continue;      // stejná úloha se na list nedává dvakrát; když stránka jiné nemá, list je kratší
          videne.add(klic);
          // společný podklad více otázek (článek ke čtení: data-list-spolecne) se tiskne jen poprvé, dál se na něj odkáže
          kopie.querySelectorAll('[data-list-spolecne]').forEach(x => {
            const o = otisk(x.textContent);
            if (podklady.has(o)) x.replaceWith(el('p', 'kostra-list-odkaz', `Čti ${x.dataset.listSpolecne} u úlohy ${podklady.get(o)}.`));
            else podklady.set(o, ulohy.length + 1);
          });
          ulohy.push({ prvek: kopie, reseni, rezim: r });
          break;
        }
      }
      document.removeEventListener('metodus:otazka', hlidej);
      document.removeEventListener('metodus:reseni', hlidej);
      const zpet = rezimoveTlacitko(puvodni);
      if (zpet) zpet.click();
      return ulohy;
    }

    document.addEventListener('metodus:odpoved', e => poOdpovedi(e.detail || {}));
    document.addEventListener('metodus:otazka', poNoveOtazce);
    return { spust, ukonci, bezi: () => !!beh, sadaUloh, popisRezimu };
  })();

  /* Pracovní list v dialogu (stejný dialog jako Tahák): hlavička se jménem, úlohy, řešení na další stránce. */
  async function otevriList(rezim, pocet, nadpis) {
    const ulohy = await Overeni.sadaUloh(rezim, pocet);
    if (!ulohy || !ulohy.length) { hlaseni('Z téhle stránky se pracovní list sestavit nedá – nemá úlohy s odpovědí.'); return; }
    let dlg = document.querySelector('dialog.kostra-dialog');
    if (!dlg) {
      dlg = el('dialog', 'kostra-dialog');
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => document.body.classList.remove('kostra-tisk-tahaku'));
    }
    dlg.setAttribute('aria-labelledby', 'kostraListNadpis');
    dlg.classList.add('kostra-list');
    dlg.addEventListener('close', () => dlg.classList.remove('kostra-list'), { once: true });
    dlg.replaceChildren();
    const h = sIkonou(el('h2'), 'tisk', 'Pracovní list · ' + nadpis, '🖨️');
    h.id = 'kostraListNadpis';
    const hlava = el('p', 'kostra-list-hlava');
    hlava.append(el('span', null, 'Jméno: '), el('span', 'kostra-list-linka'), el('span', null, 'Třída: '), el('span', 'kostra-list-linka kratka'),
      el('span', null, 'Datum: '), el('span', 'kostra-list-linka kratka'));
    const seznam = el('ol', 'kostra-list-ulohy');
    ulohy.forEach(u => { const li = el('li'); li.appendChild(u.prvek); seznam.appendChild(li); });
    const zname = ulohy.filter(u => u.reseni).length;
    const reseni = el('section', 'kostra-list-reseni');
    if (zname) {
      reseni.append(el('h3', null, 'Řešení'));
      const ol = el('ol');
      ulohy.forEach(u => { const li = el('li'); if (u.reseni) li.innerHTML = u.reseni; else li.textContent = '— (psaná odpověď, řešení se netiskne)'; ol.appendChild(li); });
      reseni.append(ol);
    }
    const tlacitka = el('div', 'kostra-dialog-tlacitka');
    const tisk = sIkonou(el('button', 'hlavni'), 'tisk', 'Vytisknout', '🖨️');
    tisk.type = 'button';
    tisk.addEventListener('click', () => tiskDialogu(dlg));
    const jine = el('button', null, 'Jiné úlohy');
    jine.type = 'button';
    jine.addEventListener('click', () => otevriList(rezim, pocet, nadpis));
    const sReseni = el('label', 'kostra-list-volba-reseni');
    const zask = el('input');
    zask.type = 'checkbox'; zask.checked = true;
    zask.addEventListener('change', () => dlg.classList.toggle('bez-reseni', !zask.checked));
    sReseni.append(zask, ' tisknout i řešení');
    const zavrit = el('button', null, 'Zavřít');
    zavrit.type = 'button';
    zavrit.addEventListener('click', () => dlg.close());
    tlacitka.append(tisk, jine);
    if (zname) tlacitka.append(sReseni);
    tlacitka.append(zavrit);
    dlg.append(h, hlava, seznam, reseni, tlacitka);
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    tisk.focus();
  }

  function hlaseni(text) {
    const h = document.querySelector('.kostra-hlaseni');
    if (!h) return;
    h.textContent = text;
    h.hidden = false;
    clearTimeout(hlaseni.t);
    hlaseni.t = setTimeout(() => { h.hidden = true; }, 6000);
  }

  function aktualizujNaposledy() {
    const b = document.querySelector('.kostra-faze [data-faze="overse"] .kostra-naposledy');
    if (!b) return;
    try {
      const data = JSON.parse(localStorage.getItem(OVERENI_KLIC) || '{}');
      const s = data[SOUBOR.replace(/^obsah\//, '')];
      const v = Array.isArray(s) && s[s.length - 1];
      b.textContent = v ? ` · naposledy ${v.spravne}/${v.celkem}` : '';
    } catch { b.textContent = ''; }
  }

  /* ---- sestavení hlavičky -------------------------------------------- */
  function sestav(polozka) {
    const predmet = (typeof KATALOG_PREDMETY !== 'undefined' && KATALOG_PREDMETY.find(p => p.id === polozka.predmet)) || null;
    const idPredmetu = predmet ? predmet.id : 'nastroj';
    // umístění – viz najdiMisto(); aplikace na celou obrazovku dostanou
    // jednořádkovou kostru bez zápatí, ať nepřijdou o pracovní plochu.
    const misto = najdiMisto();
    document.body.classList.add('kostra-stranka', misto.kompakt ? 'kostra-cela' : 'kostra-lekce');
    document.documentElement.style.setProperty('--predmet', `var(--predmet-${idPredmetu})`);

    const hlava = el('section', 'kostra');
    hlava.setAttribute('aria-label', 'O této lekci');
    nactiBarvy().then(() => { if (window.MetodusBarvy) MetodusBarvy.oznac(hlava, polozka); });

    // 1) řádek předmět · okruh · ročník a ikona stránky
    const radek = el('p', 'kostra-radek');
    radek.append(el('span', 'kostra-predmet', predmet ? predmet.label : 'Nástroj'));
    const sekce = nazevBezIkony(polozka.sekce);
    if (!predmet || sekce.toLowerCase() !== predmet.label.toLowerCase()) radek.append(el('span', 'kostra-sekce', sekce));
    const r = rocniky(polozka.rocniky);
    if (r) radek.append(el('span', 'kostra-rocnik', r));
    const znak = el('span', 'kostra-znak');
    znak.hidden = true;
    nactiIkony().then(() => {
      const vlastni = window.MetodusIkony && MetodusIkony.img(polozka, { velikost: misto.kompakt ? 28 : 64, hned: true, trida: 'kostra-ikona' });
      if (vlastni) { znak.append(vlastni); znak.hidden = false; }
    });

    // Běžná stránka: nadpis a podtitul se stěhují do záhlaví, takže lekce má
    // jedinou hlavičku. Stránka, která si místo kostry určila sama, a aplikace
    // na celou obrazovku si nadpis nechávají.
    const h1 = misto.h1;
    const stehovat = !misto.kompakt && h1 && misto.po && !misto.vyslovne;
    if (misto.kompakt) {
      radek.prepend(znak);
      hlava.append(radek);
    } else {
      const titul = el('div', 'kostra-titul');
      titul.append(radek);
      if (stehovat) {
        const nad = h1.previousElementSibling;
        if (nad && nad.matches('.nadtitul')) {          // „Interaktivní výklad" → druh stránky v řádku nad nadpisem
          radek.append(el('span', 'kostra-druh', nad.textContent.trim()));
          nad.remove();
        } else if (nad && nad.matches('.eyebrow')) nad.remove();   // „Přírodopis · Člověk" opakuje řádek záhlaví
        const pod = [];
        for (let d = h1.nextElementSibling; d && d.matches('.podtitul, .subtitle, .pod-nadpisem, .intro, .perex'); d = d.nextElementSibling) pod.push(d);
        misto.kotva = document.createComment('kostra');
        h1.before(misto.kotva);
        titul.append(h1, ...pod);
      }
      const top = el('div', 'kostra-top');
      top.append(znak, titul);
      hlava.append(top);
    }

    // 2) cíl – jen když ho stránka nemá vlastní (piloty mají rozepsaný blok .cil)
    const vlastniCil = document.querySelector('.cil:not(.kostra *)');
    if (polozka.cil && !vlastniCil) {
      const p = el('p', 'kostra-cil');
      p.append(sIkonou(el('b'), 'cil', predmet ? 'Po této lekci:' : 'K čemu to je:', '🎯'), document.createTextNode(' ' + polozka.cil));
      hlava.append(p);
    }

    // 3) fáze: cesta Výuka → Ukázka → Procvič → Ověř se, Tahák stranou
    const faze = najdiFaze();
    const pocet = Object.keys(faze).length;
    if (pocet >= 2 || faze.procvic) {
      const nav = el('nav', 'kostra-faze');
      nav.setAttribute('aria-label', 'Fáze lekce');
      FAZE.forEach(f => {
        if (!faze[f.id]) return;
        const b = el('button', null);
        b.type = 'button';
        b.dataset.faze = f.id;
        const i = el('span', 'kostra-ikona');
        if (window.MetodusIk) i.append(MetodusIk.prvek(f.ik)); else i.textContent = f.emoji;
        b.append(i, document.createTextNode(f.nazev));
        if (f.id === 'overse') {
          b.setAttribute('aria-pressed', 'false');
          b.title = `Krátké ověření: ${OTAZEK} otázek napříč režimy, bez nápovědy`;
          b.append(el('span', 'kostra-naposledy'));
        }
        if (f.id === 'tahak') b.title = 'Shrnutí na jednu obrazovku, dá se vytisknout';
        b.addEventListener('click', () => aktivujFazi(f.id, faze, polozka));
        if (f.id !== 'tahak' && nav.querySelector('button') && window.MetodusIk && !misto.kompakt) {
          const dal = el('span', 'kostra-dal');
          dal.setAttribute('aria-hidden', 'true');
          dal.append(MetodusIk.prvek('dal'));
          nav.append(dal);
        }
        nav.append(b);
      });
      hlava.append(nav);
    }
    const hl = el('p', 'kostra-hlaseni');
    hl.hidden = true;
    hl.setAttribute('role', 'status');
    hlava.append(hl);

    // 4) rodina témat (v jednořádkové kostře jen předchozí/další krok)
    const rodina = typeof KATALOG_RODINY !== 'undefined' && KATALOG_RODINY.find(x => x.cesta.includes(SOUBOR));
    if (misto.kompakt) {
      hlava.classList.add('kostra-kompakt');
      if (rodina) hlava.append(sestavKroky(rodina));
    } else {
      if (rodina) hlava.append(sestavRodinu(rodina));
      if (predmet && window.MetodusIk) hlava.append(sestavUcitele(polozka, faze, rodina));
    }

    // 5) široké záhlaví (kostra.css, .kostra-siroka): Téma a Pro učitele jsou tlačítka vpravo v řádku fází
    //    a otevírají své bloky pod ním; na telefonu se tlačítka skryjí a zůstávají rozbalovací řádky.
    const navFaze = hlava.querySelector('.kostra-faze');
    const bloky = [['tema', 'Téma', hlava.querySelector('.kostra-rodina details'), hlava.querySelector('.kostra-rodina')],
      ['ucitel', 'Pro učitele', hlava.querySelector('details.kostra-ucitel'), hlava.querySelector('details.kostra-ucitel')]].filter(x => x[2]);
    if (!misto.kompakt && navFaze && bloky.length && window.MetodusIk) {
      const nastroje = el('div', 'kostra-nastroje');
      bloky.forEach(([id, nazev, d, obal]) => {
        const tl = el('button', 'kostra-nastroj');
        tl.type = 'button';
        tl.dataset.nastroj = id;
        tl.setAttribute('aria-expanded', String(d.open));
        const i = el('span', 'kostra-ikona');
        i.append(MetodusIk.prvek(id));
        tl.append(i, document.createTextNode(nazev));
        tl.addEventListener('click', () => {
          const otevrit = !d.open;
          bloky.forEach(x => { if (x[2] !== d && x[2].open) x[2].open = false; });   // otevřený je vždy nejvýš jeden blok
          d.open = otevrit;
        });
        const stav = () => { tl.setAttribute('aria-expanded', String(d.open)); obal.classList.toggle('kostra-otevreno', d.open); };   // výšku záhlaví přeměří ResizeObserver níž
        d.addEventListener('toggle', stav);
        nastroje.append(tl);
      });
      navFaze.after(nastroje);
      hlava.classList.add('kostra-ma-nastroje');
    }
    if (!hlava.querySelector('.kostra-cil')) hlava.classList.add('kostra-bez-cile');

    if (misto.kotva) misto.kotva.replaceWith(hlava);
    else if (misto.pred) {
      misto.pred.before(hlava);
      // zarovnat se středěným obsahem stránky (kontejner s max. šířkou)
      if (!misto.kompakt) {
        const r = misto.pred.getBoundingClientRect(), k = hlava.getBoundingClientRect();
        hlava.style.maxWidth = Math.round(r.width) + 'px';
        hlava.style.marginLeft = Math.max(0, Math.round(r.left - k.left + parseFloat(getComputedStyle(hlava).marginLeft))) + 'px';
      }
    }
    else if (misto.po) misto.po.after(hlava);
    else { document.body.prepend(hlava); hlava.classList.add('kostra-nahore'); }
    // Aplikace na celou výšku okna si mohou odečíst místo kostry:
    // height: calc(100% - var(--kostra-vyska, 0px))
    // Rozložení podle skutečné šířky záhlaví (ne okna): od 780 px dva sloupce (kostra.css, .kostra-siroka).
    // Lekce v úzkém sloupci nebo na telefonu zůstává u rozložení pod sebou.
    const zmer = () => {
      const w = hlava.offsetWidth;
      if (!misto.kompakt) {
        hlava.classList.toggle('kostra-siroka', w >= 780);                     // dva sloupce
        hlava.classList.toggle('kostra-stredni', w >= 780 && w < 880);        // tlačítka Téma a Pro učitele pod cílem
        hlava.classList.toggle('kostra-uzsi', w >= 780 && w < 1060);          // bez šipek mezi fázemi
      }
      document.documentElement.style.setProperty('--kostra-vyska', hlava.offsetHeight + 'px');
    };
    zmer();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(zmer).observe(hlava);
    if (h1 && !stehovat) h1.classList.add('kostra-nadpis');

    // 5) zápatí „Kam dál" – jen když stránka nemá vlastní návaznosti
    if (rodina && !misto.kompakt && !document.querySelector('.navaznosti:not(.kostra-zapati)')) {
      (misto.zapati || document.body).append(sestavZapati(rodina));
    }
    aktualizujNaposledy();
    pripravZadani(faze);
  }

  /* ---- Pro učitele: jak lekci použít a zadání práce odkazem ------------- */
  const rezimyUloh = () => [...document.querySelectorAll('#rezimy [data-rezim], .rezimy [data-rezim]')]
    .filter(b => b.dataset.rezim !== 'ukazka' && (!b.dataset.faze || b.dataset.faze === 'procvic'));

  function sestavUcitele(polozka, faze, rodina) {
    const d = el('details', 'kostra-ucitel');
    const s = el('summary');
    s.append(sIkonou(el('span', 'kostra-rodina-stitek'), 'ucitel', 'Pro učitele', ''), document.createTextNode(' jak lekci použít a zadat'));
    d.append(s);
    const obsah = el('div', 'kostra-ucitel-obsah');
    d.append(obsah);
    d.addEventListener('toggle', () => { if (d.open && !obsah.childElementCount) naplnUcitele(obsah, polozka, faze, rodina); }, { once: true });
    return d;
  }

  function naplnUcitele(obsah, polozka, faze, rodina) {
    const rezimy = rezimyUloh();
    // 1) jak lekci použít – jen z toho, co stránka opravdu má; vlastní rozpis stránky (.cil details) má přednost
    if (!document.querySelector('.cil details')) {
      const ul = el('ul', 'kostra-ucitel-kroky');
      const krok = (cas, text) => { const li = el('li'); li.append(el('b', null, cas), document.createTextNode(' ' + text)); ul.append(li); };
      if (faze.vyuka) krok('Úvod, asi 5 minut.', faze.procvic
        ? 'Promítněte Výuku a projděte výklad společně; u pravidla se zeptejte na vlastní příklad.'
        : 'Promítněte model a nechte třídu nejdřív odhadnout, co se stane, pak to ukažte.');
      if (faze.ukazka) krok('Ukázka, 5 minut.', 'Kroky se odkrývají po jednom – před každým nechte třídu říct, co přijde.');
      if (faze.procvic) krok('Procvičení, 10–15 minut.', rezimy.length > 1
        ? `Samostatně nebo ve dvojicích. Režimy: ${rezimy.map(b => b.textContent.trim()).join(', ')}.`
        : 'Samostatně nebo ve dvojicích; po chybě stránka ukáže, proč.');
      if (faze.overse) krok('Závěr, 5 minut.', `Ověř se: ${OTAZEK} otázek bez nápovědy, počítá se první odpověď. Výsledek zůstane u tlačítka.`);
      if (faze.tahak) krok('Na doma.', 'Tahák shrnuje lekci na jednu stránku a dá se vytisknout.');
      if (ul.childElementCount) obsah.append(el('h3', null, 'Jak lekci použít v hodině'), ul);
    }
    if (polozka.predmet) {
      const pr = el('p', 'kostra-ucitel-navaznost'), a = el('a', 'kostra-lekce', 'Připravit hodinu s touto lekcí');
      a.href = new URL('obsah/priprava_hodiny.html?lekce=' + SOUBOR.replace(/^obsah\/|\.html$/g, ''), KOREN).href;
      pr.append(a, ': minutový průběh, závěrečné otázky, tisk a odpočet do hodiny.');
      obsah.append(pr);
    }
    // 2) návaznost
    if (rodina) {
      const i = rodina.cesta.indexOf(SOUBOR);
      const p = el('p', 'kostra-ucitel-navaznost');
      const pridej = (popis, f) => {
        const pol = f && najdi(f);
        if (!pol) return;
        if (p.childNodes.length) p.append(' · ');
        p.append(popis + ' ', odkazNaLekci(f, nazevBezIkony(pol.nazev)));
      };
      if (i > 0) pridej('Předtím:', rodina.cesta[i - 1]);
      if (i < rodina.cesta.length - 1) pridej('Potom:', rodina.cesta[i + 1]);
      if (p.childNodes.length) obsah.append(el('h3', null, 'Návaznost'), p);
    }
    // 2b) výstupy RVP ZV, které lekce rozvíjí (data/rvp.json, přiřazení v tools/rvp_mapovani.txt)
    const rvpMisto = el('div', 'kostra-rvp');
    obsah.append(rvpMisto);
    if (SOUBOR) fetch(new URL('data/rvp.json', KOREN)).then(r => r.ok ? r.json() : null).then(d => {
      const kody = d && d.lekce[SOUBOR];
      if (!kody) return;
      const ul = el('ul', 'kostra-ucitel-kroky');
      kody.forEach(k => {
        const li = el('li');
        li.append(el('b', null, d.vystupy[k][0]), document.createTextNode(' ' + d.vystupy[k][1]));
        ul.append(li);
      });
      const p = el('p', 'kostra-ucitel-tip');
      p.append('Lekce výstup rozvíjí, sama ho celý nepokrývá. Přehled všech výstupů je v ', odkazNaLekci('obsah/osnova.html', 'Osnově'), '.');
      rvpMisto.append(el('h3', null, 'Výstupy RVP ZV'), ul, p);
    }).catch(() => { /* bez dat (offline poprvé, file://) se blok jen neukáže */ });
    // 3) zadání odkazem – jen u lekcí, které umějí Ověř se
    if (faze.overse) {
      obsah.append(el('h3', null, 'Zadat práci odkazem nebo na papíře'));
      obsah.append(el('p', null, 'Vyberte režim a počet otázek. Žák otevře odkaz, vypracuje úlohy bez nápovědy a na konci uvidí výsledek, který vám ukáže. Nic se nikam neodesílá. Tlačítko Pracovní list připraví tytéž úlohy k vytištění.'));
      const radek = el('div', 'kostra-zadat');
      const vyber = el('select');
      vyber.setAttribute('aria-label', 'Režim');
      vyber.append(new Option('Všechny režimy', ''));
      rezimy.forEach(b => vyber.append(new Option(b.textContent.trim(), b.dataset.rezim)));
      const pocet = el('select');
      pocet.setAttribute('aria-label', 'Počet otázek');
      [5, 8, 10, 15, 20].forEach(n => pocet.append(new Option(n + ' otázek', n, n === 10, n === 10)));
      const adresa = el('input');
      adresa.type = 'text'; adresa.readOnly = true;
      adresa.setAttribute('aria-label', 'Odkaz pro žáky');
      const kopie = sIkonou(el('button'), 'kopirovat', 'Kopírovat odkaz', '📋');
      kopie.type = 'button';
      const qrTl = el('button', null, 'QR kód');
      qrTl.type = 'button';
      const qr = el('div', 'kostra-qr');
      qr.hidden = true;
      const sloz = () => {
        const u = new URL(location.href);
        u.search = ''; u.hash = '';
        u.searchParams.set('zadani', (vyber.value || 'vse') + '.' + pocet.value);
        adresa.value = u.href;
        if (!qr.hidden) kresliQr();
      };
      function kresliQr() {
        nactiSkript('obsah/lib/qrcode.min.js', () => window.QRCode).then(() => {
          qr.replaceChildren();
          if (!window.QRCode) { qr.textContent = 'QR kód se nepodařilo vytvořit.'; return; }
          new QRCode(qr, { text: adresa.value, width: 180, height: 180, correctLevel: QRCode.CorrectLevel.M });
        });
      }
      vyber.addEventListener('change', sloz);
      pocet.addEventListener('change', sloz);
      adresa.addEventListener('focus', () => adresa.select());
      kopie.addEventListener('click', () => {
        const hotovo = () => { sIkonou(kopie, 'check', 'Zkopírováno', '✅'); setTimeout(() => sIkonou(kopie, 'kopirovat', 'Kopírovat odkaz', '📋'), 1800); };
        const nahradni = () => { adresa.select(); try { document.execCommand('copy'); hotovo(); } catch { /* zůstane označený text */ } };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(adresa.value).then(hotovo, nahradni);
        else nahradni();
      });
      qrTl.addEventListener('click', () => { qr.hidden = !qr.hidden; if (!qr.hidden) kresliQr(); });
      // tytéž úlohy na papír: pracovní list s řešením
      const listTl = sIkonou(el('button'), 'tisk', 'Pracovní list', '🖨️');
      listTl.type = 'button';
      listTl.title = 'Úlohy zvoleného režimu k vytištění, řešení na zvláštní stránce';
      listTl.addEventListener('click', () => otevriList(vyber.value, +pocet.value, nazevBezIkony(polozka.nazev)));
      radek.append(vyber, pocet, kopie, qrTl);
      // list jde sestavit jen z úloh s otázkou na ploše; stránky s panelem úkolů k modelu (badani.js) je nemají
      if (typeof Uloha !== 'undefined' || document.querySelector('[data-kostra-odpovedi]')) radek.append(listTl);
      obsah.append(radek, adresa, qr);
      sloz();
    }
    const tip = el('p', 'kostra-ucitel-tip');
    tip.append('Na plátno: režim projektor v horní liště (F8). Pracovní list k tisku a nástroje do hodiny jsou v ',
      odkazNaLekci('obsah/ucitel.html', 'Kabinetu učitele'), '.');
    obsah.append(tip);
  }

  /* Stránka otevřená odkazem se zadáním (?zadani=rezim.pocet): pruh s tlačítkem Začít. */
  function pripravZadani(faze) {
    const m = (new URLSearchParams(location.search).get('zadani') || '').match(/^([\w-]+)\.(\d{1,2})$/);
    if (!m) return;
    const zadani = { rezim: m[1] === 'vse' ? '' : m[1], pocet: Math.min(30, Math.max(3, Number(m[2]))), kod: m[0] };
    const cil = (document.querySelector('#rezimy [data-rezim], .rezimy [data-rezim]') && document.querySelector('#rezimy, .rezimy'))
      || document.querySelector('[data-kostra-odpovedi]') || document.querySelector('#plocha, .plocha');
    if (!faze.overse || !cil) return;
    const tl = zadani.rezim && rezimoveTlacitko(zadani.rezim);
    const pruh = el('section', 'kostra-zadani');
    pruh.setAttribute('aria-label', 'Zadaná práce');
    const text = el('p');
    text.append(sIkonou(el('b'), 'ucitel', 'Zadaná práce:', ''), document.createTextNode(
      ` ${tl ? tl.textContent.trim() : 'všechny režimy'} · ${zadani.pocet} otázek. Bez nápovědy, počítá se první odpověď.`));
    const start = sIkonou(el('button', 'hlavni'), 'hrat', 'Začít', '▶');
    start.type = 'button';
    start.addEventListener('click', () => { pruh.remove(); Overeni.spust({ zadani }); });
    pruh.append(text, start);
    cil.parentElement.insertBefore(pruh, cil);
  }

  /* Kam kostru vložit:
     • stránka může určit místo sama: data-kostra-misto="po" (vložit za prvek);
     • nadpis v běžném toku stránky → pod nadpis a podtitul;
     • nadpis uvnitř vodorovné lišty (aplikace, simulace) → pod celou lištu,
       v jednořádkové podobě;
     • stránka bez nadpisu → na začátek těla, jednořádkově. */
  function najdiMisto() {
    const zapati = document.querySelector('[data-kostra-zapati]');
    const vyslovne = document.querySelector('[data-kostra-misto="po"]');
    const pred = document.querySelector('[data-kostra-misto="pred"]');
    const h1 = [...document.querySelectorAll('h1')].find(mimoKostru) || null;
    const celaObrazovka = getComputedStyle(document.body).overflow === 'hidden' ||
      getComputedStyle(document.documentElement).overflow === 'hidden';
    if (pred) return { pred, h1: null, kompakt: celaObrazovka, zapati };
    if (vyslovne) return { po: vyslovne, h1, kompakt: celaObrazovka, zapati, vyslovne: true };
    if (!h1) return { po: null, h1, kompakt: true, zapati };
    const vRadku = e => {
      const r = e && e !== document.body && getComputedStyle(e);
      return r && ((r.display.includes('flex') && !r.flexDirection.startsWith('column')) || r.display.includes('grid'));
    };
    let a = h1;
    while (a.parentElement && a.parentElement !== document.body && vRadku(a.parentElement)) a = a.parentElement;
    if (a !== h1) return { po: a, h1, kompakt: true, zapati };
    let kotva = h1, dalsi = h1.nextElementSibling;
    while (dalsi && dalsi.matches('.podtitul, .subtitle, .pod-nadpisem')) { kotva = dalsi; dalsi = dalsi.nextElementSibling; }
    return { po: kotva, h1, kompakt: celaObrazovka, zapati };
  }

  /* V jednořádkové kostře: jen předchozí a další krok tématu. */
  function sestavKroky(rodina) {
    const i = rodina.cesta.indexOf(SOUBOR);
    const nav = el('nav', 'kostra-kroky');
    nav.setAttribute('aria-label', 'Téma ' + rodina.nazev);
    nav.append(sIkonou(el('span', 'kostra-rodina-stitek'), 'tema', rodina.nazev, '🧭'));
    const pridej = (f, text) => {
      const p = f && najdi(f);
      if (p) { const a = odkazNaLekci(f, text); a.title = nazevBezIkony(p.nazev); nav.append(a); }
    };
    if (i > 0) pridej(rodina.cesta[i - 1], '← předchozí');
    if (i < rodina.cesta.length - 1) pridej(rodina.cesta[i + 1], 'další →');
    return nav;
  }

  function sestavRodinu(rodina) {
    const nav = el('nav', 'kostra-rodina');
    nav.setAttribute('aria-label', 'Rodina témat: ' + rodina.nazev);
    const d = el('details');
    const s = el('summary');
    const i = rodina.cesta.indexOf(SOUBOR);
    s.append(sIkonou(el('span', 'kostra-rodina-stitek'), 'tema', 'Téma', '🧭'), document.createTextNode(' ' + rodina.nazev + ' '),
      el('span', 'kostra-rodina-poradi', `· krok ${i + 1} z ${rodina.cesta.length}`));
    d.append(s);
    if (rodina.popis) d.append(el('p', 'kostra-rodina-popis', rodina.popis));
    const ol = el('ol', 'kostra-cesta');
    rodina.cesta.forEach(f => {
      const p = najdi(f);
      if (!p) return;
      const li = el('li');
      const nazev = nazevBezIkony(p.nazev);
      if (f === SOUBOR) {
        const t = el('span', 'kostra-tady', nazev);
        t.setAttribute('aria-current', 'page');
        li.append(t);
      } else {
        li.append(odkazNaLekci(f, nazev));
      }
      const rr = rocniky(p.rocniky);
      if (rr) li.append(el('small', null, ' ' + rr.replace(' ročník', '')));
      if (f === rodina.hlavni) li.append(el('span', 'kostra-hlavni', '★ hlavní lekce'));
      ol.append(li);
    });
    d.append(ol);
    nav.append(d);
    return nav;
  }

  function sestavZapati(rodina) {
    const i = rodina.cesta.indexOf(SOUBOR);
    const nav = el('nav', 'navaznosti kostra-zapati');
    nav.setAttribute('aria-label', 'Kam dál');
    nav.append(el('h2', null, 'Kam dál'));
    const radek = el('div', 'radek');
    const pridej = (popis, f) => {
      const p = f && najdi(f);
      if (!p) return;
      const s = el('span', null, popis + ': ');
      s.append(odkazNaLekci(f, nazevBezIkony(p.nazev)));
      radek.append(s);
    };
    if (i > 0) pridej('Předchozí krok', rodina.cesta[i - 1]);
    if (i < rodina.cesta.length - 1) pridej('Další krok', rodina.cesta[i + 1]);
    if (rodina.hlavni !== SOUBOR) pridej('Hlavní lekce tématu', rodina.hlavni);
    nav.append(radek);
    return nav;
  }

  function aktivujFazi(id, faze, polozka) {
    const f = faze[id];
    // Komponenty mimo tok stránky (panel úkolů k modelu) se samy otevřou.
    document.dispatchEvent(new CustomEvent('metodus:faze', { detail: { id } }));
    if (id !== 'overse' && Overeni.bezi()) Overeni.ukonci(true);
    if (id === 'tahak') return otevriTahak(f.prvky, nazevBezIkony(polozka.nazev));
    if (id === 'overse') return Overeni.bezi() ? Overeni.ukonci(true) : Overeni.spust();
    if (id === 'ukazka' && f.rezim) { f.rezim.click(); return rolujNa(f.cil); }
    // cílem fáze může být tlačítko režimu (data-faze na tlačítku v .rezimy)
    if (f.cil && f.cil.matches('button, [data-rezim], .tab, [role="tab"]')) {
      f.cil.click();
      return rolujNa(f.cil.closest('#rezimy, .rezimy, .tabs, [role="tablist"]') || f.cil);
    }
    if (id === 'procvic') {
      // z ukázky nebo výkladu rovnou do prvního procvičovacího režimu
      const jeVyklad = b => b.dataset.rezim === 'ukazka' || (b.dataset.faze && b.dataset.faze !== 'procvic');
      const aktivni = document.querySelector('#rezimy .active, .rezimy .active');
      if (aktivni && jeVyklad(aktivni)) {
        const prvni = [...document.querySelectorAll('#rezimy [data-rezim], .rezimy [data-rezim]')].find(b => !jeVyklad(b));
        prvni?.click();
      }
    }
    if (f.cil) rolujNa(f.cil);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---- veřejné rozhraní pro stránky bez uloha.js ---------------------- */
  const odpovedi = new WeakMap();
  window.Kostra = {
    ulohy: (pocet, rezim) => Overeni.sadaUloh(rezim || '', pocet),   // [{prvek, reseni}] pro závěrečné otázky v Přípravě hodiny
    /* Stránka bez uloha.js ohlásí odpověď: Kostra.odpoved(spravne, otazka),
       kde `otazka` je libovolný objekt jedné otázky (první volání = první pokus). */
    odpoved(spravne, otazka) {
      const klic = otazka || {};
      const prvniPokus = !odpovedi.has(klic);
      odpovedi.set(klic, true);
      document.dispatchEvent(new CustomEvent('metodus:odpoved', { detail: { spravne: !!spravne, prvniPokus, stav: klic } }));
    },
    otazka(reseni) { document.dispatchEvent(new CustomEvent('metodus:otazka', { detail: reseni != null ? { reseni: String(reseni) } : {} })); },   // reseni (HTML) je pro pracovní list
  };

  /* ---- zdroje převzatých obrázků ------------------------------------ */
  /* Licence CC BY a CC BY-SA vyžadují autora, licenci a odkaz na zdroj.
     Seznam ke stránce sestavuje tools/zdroje_obrazku.py. */
  function pripojZdroje() {
    if (document.querySelector('.zdroje-obrazku')) return;
    // Velký soubor se zdroji (140 kB) stahují jen stránky, které převzatý obrázek mají; ostatním stačí malý seznam.
    fetch(new URL('data/obrazky-stranky.json', KOREN)).then(r => r.ok ? r.json() : null).catch(() => null).then(stranky => {
      if (Array.isArray(stranky) && !stranky.includes(SOUBOR)) return null;
      return fetch(new URL('data/obrazky-zdroje.json', KOREN)).then(r => r.ok ? r.json() : null);
    }).then(d => {
      const seznam = d && d.stranky[SOUBOR];
      if (!seznam || !seznam.length) return;
      const odkaz = (url, text) => {
        if (!url) return document.createTextNode(text);
        const a = el('a', null, text);
        a.href = url;
        a.rel = 'noopener';
        a.target = '_blank';
        return a;
      };
      const box = el('details', 'zdroje-obrazku');
      box.append(el('summary', null, `Zdroje fotografií a reprodukcí (${seznam.length})`));
      const ol = el('ol');
      seznam.forEach(i => {
        const z = d.zdroje[i];
        const li = el('li');
        li.append(odkaz(z.z, z.n), document.createTextNode(` — ${z.a}, `), odkaz(z.lu, z.l));
        ol.append(li);
      });
      box.append(ol);
      document.body.append(box);
    }).catch(() => { /* bez seznamu zdrojů stránka funguje dál */ });
  }

  /* ---- start ---------------------------------------------------------- */
  pripojStyl();
  function start() {
    nactiZnaky();
    Promise.all([nactiKatalog(), nactiIk()]).then(() => {
      const polozka = najdi(SOUBOR);
      if (!polozka) return;   // stránka mimo katalog (rozcestníky, testy)
      sestav(polozka);
    }).catch(() => { /* bez katalogu stránka funguje jako dřív */ }).then(pripojZdroje);
  }
  /* Kostra je `defer`, takže běží ještě před DOMContentLoaded – a před
     ostatními odloženými skripty stránky. Některé stránky si apps.js načítají
     samy (také odloženě); katalog se proto hledá až po DOMContentLoaded,
     jinak by se načetl dvakrát. */
  let spusteno = false;
  const jednou = () => { if (!spusteno) { spusteno = true; start(); } };
  if (document.readyState === 'complete') jednou();
  else {
    document.addEventListener('DOMContentLoaded', jednou);
    window.addEventListener('load', jednou);
  }
})();
