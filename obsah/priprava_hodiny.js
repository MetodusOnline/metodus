/* Příprava hodiny. Průběh se skládá z obsahu zvolené lekce (výklad, řešená ukázka, režimy, „Zapamatuj si“),
   cíle z katalogu, výstupů z data/rvp.json a návaznosti z KATALOG_RODINY. Vše jde přepsat; přípravy zůstávají v prohlížeči.
   Adresa ?lekce=ch9_ph otevře poslední uloženou přípravu lekce, nebo sestaví novou. */
'use strict';
const KLIC = 'metodus_pripravy_v1', KLIC_HODINA = 'metodus_hodina_v1';
const $ = id => document.getElementById(id);
const el = (z, trida, text) => { const e = document.createElement(z); if (trida) e.className = trida; if (text != null) e.textContent = text; return e; };
const V_RAMU = window.self !== window.top;
const cti = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const zapis = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); return true; } catch { return false; } };
const bez = t => t.toLocaleLowerCase('cs').normalize('NFD').replace(/\p{M}/gu, '');
const cisty = t => (t || '').replace(/\s+/g, ' ').trim();
const bezIkony = n => n.replace(/^[^\p{L}\p{N}]+/u, '').trim();
const FORMY = ['celá třída', 'dvojice', 'skupiny', 'samostatně', 'diskuse'];
const TYPY = { nova: 'nové učivo', procvic: 'procvičování', opakovani: 'opakování a prověření' };

/* ============================================================ lekce a její obsah */
const LEKCE = KATALOG_SEKCE.flatMap(s => s.polozky.map(p => ({ ...p, nazev: bezIkony(p.nazev) }))).filter(p => p.predmet && p.stav !== 'plan');
const najdi = f => LEKCE.find(l => l.soubor === f);
const nazevPredmetu = l => KATALOG_PREDMETY.find(p => p.id === l.predmet)?.label || '';
const rocnik = r => !r?.length ? '' : r.length === 1 ? r[0] + '. ročník' : `${Math.min(...r)}.–${Math.max(...r)}. ročník`;

/* Text prvku tak, aby dával smysl i bez vzhledu: indexy, zlomky a možnosti odpovědí. */
const HORNI = Object.fromEntries([...'0123456789+-n'].map((z, i) => [z, [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ'][i]])), DOLNI = Object.fromEntries([...'0123456789'].map((z, i) => [z, [...'₀₁₂₃₄₅₆₇₈₉'][i]]));
function text(p) {
  if (p.nodeType === 3) return p.data.replace(/(?![\d#*©®™])\p{Extended_Pictographic}[\uFE0F\u200D]*/gu, '');
  if (p.nodeType !== 1 || p.matches('script, style, svg, img, [aria-hidden=true]')) return '';
  // prvek vložený do živé lekce prozradí, co je skryté (popisky, které by vyzradily odpověď) a co stojí samostatně
  const styl = p.isConnected && p.ownerDocument.defaultView?.getComputedStyle(p);
  if (styl && (styl.display === 'none' || styl.visibility === 'hidden')) return '';
  const vnitrek = () => [...p.childNodes].map(text).join('');
  if (p.matches('sup, sub')) {
    const t = cisty(vnitrek()), m = p.matches('sup') ? HORNI : DOLNI;
    return [...t].every(z => m[z.replace('−', '-')]) ? [...t].map(z => m[z.replace('−', '-')]).join('') : (p.matches('sup') ? '^(' : '_(') + t + ')';
  }
  if (p.matches('.podpisek, small') && p.previousSibling) return ' – ' + cisty(vnitrek());
  if (p.matches('.zlomek, .frac') && p.children.length > 1) return [...p.children].map(x => cisty(text(x))).filter(Boolean).map(t => /[^(]\s*[+−-]/.test(t) ? `(${t})` : t).join('/');
  if (p.matches('.kostra-list-moznosti')) return '\n' + [...p.children].map((x, i) => `${'ABCDEFGH'[i] || '•'}) ${moznost(x, i)}`).join('   ') + '\n';
  if (p.matches('.kostra-list-linka, .mezera')) return ' ____ ';
  if (styl && /^inline-/.test(styl.display)) return ' ' + vnitrek() + ' ';
  if (styl && /^(block|flex|grid|table)/.test(styl.display)) return '\n' + vnitrek() + '\n';
  return p.matches('div, p, li, tr, h2, h3, h4, section, br') ? '\n' + vnitrek() + '\n' : vnitrek();
}
/* Text jedné možnosti: bez čísla klávesy na začátku a s mezerou mezi samostatnými částmi („synonyma“ + „stejný význam“). */
function moznost(x, i) {
  const casti = [...x.childNodes].filter(c => cisty(text(c)));
  if (casti.length > 1 && casti[0].nodeType === 1 && cisty(text(casti[0])) === String(i + 1)) casti.shift();
  const oddelit = casti.length > 1 && casti.every(c => c.nodeType === 1 && !c.matches('sup, sub, b, i, em, strong, .zlomek, .frac'));
  return cisty(casti.map(text).join(oddelit ? ' – ' : ''));
}
const radky = t => t.split('\n').map(cisty).filter(Boolean).join('\n');

let rvpData = null;
async function nactiLekci(soubor) {
  const l = najdi(soubor);
  if (!l) return null;
  const i = { soubor, nazev: l.nazev, predmet: nazevPredmetu(l), rocnik: rocnik(l.rocniky), cil: KATALOG_CILE[soubor] || KATALOG_VYUKA[soubor]?.cil || '',
    rezimy: [], karty: [], rvp: [] };
  const rodina = KATALOG_RODINY.find(r => r.cesta.includes(soubor)), k = rodina ? rodina.cesta.indexOf(soubor) : -1;
  if (k > 0) i.predtim = rodina.cesta[k - 1];
  if (k >= 0 && k < rodina.cesta.length - 1) i.potom = rodina.cesta[k + 1];
  try {
    const d = new DOMParser().parseFromString(await (await fetch('../' + soubor)).text(), 'text/html');
    const v = d.querySelector('details.vyklad'), u = d.querySelector('details.ukazka-kroky');
    if (v) {
      i.vyklad = cisty(v.querySelector('summary')?.textContent).replace(/^Výklad:\s*/, '');
      i.karty = [...v.querySelectorAll('.vyklad-karta h3')].map(x => cisty(text(x)));
      i.chyba = [...v.querySelectorAll('p')].flatMap(p => cisty(text(p)).split(/(?<=[.!?])\s+(?=[A-ZÁČĎÉÍŇÓŘŠŤÚŽ])/)).find(t => /^(Pozor:? )?(Častá|Typická|Nejčastější|Běžná) chyba/.test(t));
    }
    i.zapamatuj = radky(text(d.querySelector('.zapamatuj') || el('i')));
    if (u) i.ukazka = { zadani: cisty(text(u.querySelector('.zadani-ukazky') || el('i'))) || cisty(u.querySelector('summary')?.textContent).replace(/^Ukázka:\s*/, ''),
      vysledek: cisty(text(u.querySelector('.vysledek-ukazky') || el('i'))).replace(/^✅\s*/, '') };
    i.rezimy = [...d.querySelectorAll('#rezimy [data-rezim], .rezimy [data-rezim]')].filter(b => b.dataset.rezim !== 'ukazka' && (!b.dataset.faze || b.dataset.faze === 'procvic'))
      .map(b => bezIkony(cisty(b.textContent))).filter(Boolean);
    const ulohy = !!d.querySelector('script[src*="uloha.js"], [data-kostra-odpovedi]');
    i.overeni = ulohy && !d.querySelector('[data-kostra-overeni="ne"]') && !!d.querySelector('#plocha, .plocha, [data-kostra-odpovedi]');
    if (!ulohy) i.rezimy = [];
  } catch { i.bezObsahu = true; }   // file:// nebo offline před prvním otevřením lekce
  try {
    rvpData ||= await (await fetch('../data/rvp.json')).json();
    i.rvp = (rvpData.lekce[soubor] || []).map(kod => rvpData.vystupy[kod]);
  } catch { /* bez výstupů */ }
  return i;
}

/* ============================================================ návrh průběhu */
/* Rozdělí minuty podle vah na celá čísla, aby součet seděl přesně a každý krok měl aspoň minutu. */
function rozdelMinuty(vahy, celkem) {
  const s = vahy.reduce((a, b) => a + b, 0), presne = vahy.map(v => v / s * celkem), m = presne.map(x => Math.max(1, Math.floor(x)));
  let zbyva = celkem - m.reduce((a, b) => a + b, 0);
  const poradi = presne.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  for (let k = 0; zbyva > 0; k++, zbyva--) m[poradi[k % m.length]]++;
  while (zbyva < 0) { const i = m.indexOf(Math.max(...m)); if (m[i] <= 1) break; m[i]--; zbyva++; }
  return m;
}
const seznam = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a.at(-1);
const vUv = t => `„${t}“`;

function navrhKroky(i, typ, delka, zarizeni) {
  const f = i.soubor.split('/').pop(), k = [];
  const lekce = { text: 'Otevřít lekci', url: f }, zaci = zarizeni === 'zaci';
  const krok = (vaha, nazev, forma, popis, odkazy = []) => k.push({ vaha, nazev, forma, popis: popis.filter(Boolean).join('\n'), odkazy });
  const pred = i.predtim && najdi(i.predtim), pot = i.potom && najdi(i.potom);
  const nastroj = (t, id) => ({ text: t, url: 'ucitel.html?nastroj=' + id });
  const prace = n => zaci
    ? [`Žáci si otevřou zadání (${n} otázek) a pracují svým tempem. Počítá se první odpověď, výsledek ukážou na obrazovce.`]
    : ['Rozdej pracovní list. Vytiskneš ho přímo v lekci: Pro učitele, Pracovní list.'];
  const praceOdkaz = n => zaci && i.overeni ? { text: 'Zadání pro žáky', url: `${f}?zadani=vse.${n}`, qr: true } : lekce;
  const podpora = [i.ukazka && 'Kdo si neví rady, vrátí se k řešené ukázce.', pot && `Kdo je hotový, může zkusit navazující lekci ${vUv(pot.nazev)}.`].filter(Boolean).join(' ');
  const zaver = ['Každý odpoví sám a písemně na závěrečné otázky (níže).', 'Odpovědi vyber nebo nech zvednout na tabulkách. Podle nich poznáš, čím začít příště.'];

  krok(4, 'Úvod a cíl', 'celá třída', [i.cil && `Řekni cíl hodiny: ${vUv(i.cil)}`,
    pred ? `Připomeň předchozí téma ${vUv(pred.nazev)}: co si z něj třída pamatuje?` : 'Zeptej se, co už třída o tématu ví.'], pred ? [{ text: 'Předchozí téma', url: i.predtim.split('/').pop() }] : []);

  if (typ === 'nova') {
    if (i.vyklad) krok(9, 'Výklad', 'celá třída', [`Promítni výklad ${vUv(i.vyklad)}.`, i.karty.length && `Zastav se u těchto bodů: ${i.karty.join(' · ')}.`, i.chyba && `Upozorni předem: ${i.chyba}`], [lekce]);
    else if (i.rezimy.length) krok(9, 'Výklad', 'celá třída', ['Promítni část Výuka a projděte ji společně.', 'U každého pravidla si vyžádej vlastní příklad.'], [lekce]);
    else krok(12, 'Zkoumání', 'celá třída', ['Promítni lekci. Než něco změníš nebo spustíš, nech třídu odhadnout, co se stane.', 'Pak to ukaž a společně vysvětlete, proč to tak dopadlo.'], [lekce]);
    if (i.ukazka) krok(6, 'Řešená ukázka', 'celá třída', [`Řešte společně: ${i.ukazka.zadani}`, 'Kroky se odkrývají po jednom. Před každým se zeptej, co přijde.', i.ukazka.vysledek && `Výsledek: ${i.ukazka.vysledek}`], [lekce]);
    if (i.rezimy.length || i.overeni) {
      krok(5, 'První úlohy společně', 'celá třída', [i.rezimy[0] ? `Na plátně 3–5 úloh v režimu ${vUv(i.rezimy[0])}.` : 'Na plátně 3–5 úloh z lekce.', 'Odpovídají všichni najednou, na prstech nebo na tabulkách. Pak jeden zdůvodní.'], [lekce, nastroj('Losování žáka', 'losovani')]);
      krok(13, 'Samostatná práce', 'samostatně', [...prace(10), i.rezimy.length > 1 && `Lekce nabízí: ${i.rezimy.join(', ')}.`, podpora], [praceOdkaz(10), nastroj('Semafor hluku', 'semafor')]);
    } else krok(13, 'Práce ve dvojicích', 'dvojice', [zaci ? 'Dvojice lekci samy zkoumají a zapíšou tři zjištění.' : 'Dvojice zapíšou tři zjištění z toho, co viděly na plátně, a jednu otázku.', 'Vybrané dvojice svá zjištění přečtou a ostatní je ověří.'], [lekce]);
  } else if (typ === 'procvic') {
    krok(4, 'Připomenutí pravidla', 'celá třída', [i.zapamatuj ? 'Nech žáky říct pravidlo vlastními slovy a porovnejte ho s tímto:\n' + i.zapamatuj : 'Nech žáky říct vlastními slovy, na čem lekce stojí.', i.chyba], [lekce]);
    krok(6, 'Rozcvička na plátně', 'celá třída', ['5 úloh, odpovídají všichni najednou. Chybné odpovědi společně rozeberte.', i.rezimy[0] && `Začni režimem ${vUv(i.rezimy[0])}.`], [lekce]);
    krok(10, 'Procvičování ve dvojicích', 'dvojice', ['Jeden řeší a nahlas vysvětluje postup, druhý kontroluje. Po každé úloze se vymění.', i.rezimy.length > 1 && `Vystřídejte: ${i.rezimy.join(', ')}.`], [lekce, nastroj('Rozdělit třídu', 'skupiny')]);
    krok(13, 'Samostatná práce', 'samostatně', [...prace(15), podpora], [praceOdkaz(15)]);
  } else {
    krok(9, 'Co už umíme', 'samostatně', i.overeni ? [...prace(8), 'Zapiš si, které úlohy dělaly potíže nejvíc žákům.'] : ['Každý sám napíše tři věci, které si z tématu pamatuje. Pak je porovná se sousedem.'], [praceOdkaz(8)]);
    krok(8, 'Rozbor chyb', 'celá třída', ['Vyřešte společně 2–3 úlohy, ve kterých se nejvíc chybovalo.', i.chyba, i.zapamatuj && 'Pravidlo k připomenutí:\n' + i.zapamatuj], [lekce]);
    krok(14, 'Soutěž skupin', 'skupiny', ['Skupiny střídavě řeší úlohy z plátna. Bod je za správnou odpověď se zdůvodněním.', 'Odpovídá vždy jiný člen skupiny.'], [lekce, nastroj('Rozdělit do skupin', 'skupiny'), nastroj('Skóre týmů', 'skore')]);
  }
  krok(5, 'Závěrečné otázky', 'samostatně', zaver);
  krok(3, 'Shrnutí', 'celá třída', [i.zapamatuj && typ === 'nova' ? 'Žáci si zapíšou:\n' + i.zapamatuj : 'Jeden žák shrne hodinu jednou větou, ostatní doplní.', pot && `Na téma navazuje lekce ${vUv(pot.nazev)}.`]);

  const m = rozdelMinuty(k.map(x => x.vaha), delka);
  return k.map(({ vaha, ...x }, j) => ({ ...x, min: m[j] }));
}

/* Ručně připravená a ověřená hodina má přednost před návrhem. */
const PRIPRAVENE = {
  'obsah/ch9_ph.html': () => ({
    nazev: 'Porovnáváme pH',
    cil: 'Žák porovná dvě hodnoty pH, vysvětlí jejich vztah ke koncentraci H₃O⁺ v modelu zředěných roztoků a zdůvodní koeficienty neutralizační rovnice.',
    kroky: [
      { min: 8, nazev: 'Připomenutí', forma: 'celá třída', popis: 'Připomeň rozlišení kyselého, neutrálního a zásaditého prostředí při 25 °C.', odkazy: [{ text: 'Otevřít lekci', url: 'ch9_ph.html' }] },
      { min: 12, nazev: 'Aktivita na tabuli', forma: 'celá třída', popis: 'Nastav pH 3 a 5. Každý nejprve předpoví nižší pH a poměr koncentrací, teprve pak společně ověřte. Zkuste také stejné hodnoty a pH 7.', odkazy: [{ text: 'Aktivita pro tabuli', url: 'ch9_ph.html?tabule=1#vedena-aktivita' }] },
      { min: 17, nazev: 'Samostatná práce', forma: 'samostatně', popis: 'Žáci vyplní tři úlohy a vysvětlí postup ve dvojici.', odkazy: [{ text: 'Pracovní list a klíč', url: 'pracovni_listy.html?lekce=ch9_ph' }] },
      { min: 8, nazev: 'Závěrečná otázka', forma: 'samostatně', popis: 'Odpověď nejprve každý napíše sám.', odkazy: [] }],
    otazky: [{ q: 'Roztok A má pH 4, roztok B pH 6. Který má v modelu zředěných roztoků vyšší koncentraci H₃O⁺ a kolikrát? Znamená pH 6 neutrální prostředí při 25 °C? Zdůvodni.',
      a: 'A, přibližně 100×. Oba roztoky jsou kyselé; neutrální je při 25 °C pH 7. Při záměně rozdílu 2 za dvojnásobek se vraťte k modelu.' }],
  }),
};

/* ============================================================ stav */
let pripravy = cti(KLIC, []);
if (!Array.isArray(pripravy)) pripravy = [];
let p = null;            // otevřená příprava
let ulozena = false;     // návrh se uloží až první úpravou nebo tlačítkem
const uloz = () => {
  p.zmeneno = Date.now();
  if (!ulozena) { pripravy.unshift(p); ulozena = true; }
  const ok = zapis(KLIC, pripravy);
  stav(ok ? 'Uloženo v tomto prohlížeči.' : 'Prohlížeč ukládání nedovolil. Přípravu si vytiskni nebo zkopíruj.');
  vykresliMoje();
};
const stav = t => { const s = $('phStav'); if (s) s.textContent = t; };

async function sestav(soubor) {
  const i = await nactiLekci(soubor);
  if (!i) { Dialog.chyba('Tuhle lekci v katalogu nemám.'); return; }
  const typ = $('typ').value, delka = Number($('delka').value), zarizeni = $('zarizeni').value;
  const hotova = typ === 'nova' && delka === 45 && PRIPRAVENE[soubor]?.();
  p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), lekce: soubor, nazev: i.nazev, typ, delka, zarizeni, rocnik: i.rocnik, predmet: i.predmet, cil: i.cil, rvp: i.rvp,
    pomucky: zarizeni === 'zaci' ? 'projektor, počítač nebo tablet pro každého žáka' : 'projektor, vytištěné pracovní listy', otazky: [], poznamka: '',
    kroky: hotova ? [] : navrhKroky(i, typ, delka, zarizeni), ...(hotova || {}) };
  ulozena = false;
  zvol(soubor);
  vykresli();
  stav(i.bezObsahu ? 'Obsah lekce se nepodařilo načíst, průběh je proto jen obecný. Otevři web přes internet, ne jako soubor.' : 'Návrh se uloží, jakmile v něm něco upravíš.');
  if (!p.otazky.length && i.overeni) vyberOtazky(3);
  $('priprava').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function otevri(pr) { p = pr; ulozena = true; zvol(p.lekce); $('typ').value = p.typ; $('delka').value = p.delka; $('zarizeni').value = p.zarizeni; vykresli(); stav('Uloženo v tomto prohlížeči.'); }

/* ---- otázky z lekce: lekce se načte do neviditelného rámu a Kostra z ní vybere úlohy ---- */
let ramId = 0;
async function vyberOtazky(kolik) {
  const pro = p, id = ++ramId;
  stav('Vybírám otázky z lekce…');
  const r = el('iframe');
  r.title = 'Načítání úloh'; r.tabIndex = -1; r.setAttribute('aria-hidden', 'true');
  r.style.cssText = 'position:fixed;left:0;bottom:0;width:900px;height:700px;opacity:0;pointer-events:none;border:0;z-index:-1';
  r.src = p.lekce.split('/').pop() + '?zadani=';   // prázdné zadání: výklad se neoznačí jako přečtený
  document.body.append(r);
  let nove = [];
  try {
    await new Promise((ok, zle) => { r.onload = ok; setTimeout(() => zle(Error('limit')), 15000); });
    for (let k = 0; k < 60 && !r.contentWindow.Kostra?.ulohy; k++) await new Promise(o => setTimeout(o, 50));
    await new Promise(o => setTimeout(o, 300));
    const ulohy = await Promise.race([r.contentWindow.Kostra.ulohy(kolik * 3), new Promise((o, zle) => setTimeout(() => zle(Error('limit')), 12000))]) || [];
    // úloha postavená na obrázku nebo bez známého řešení se na otázku k napsání nehodí
    const misto = r.contentDocument.querySelector('#plocha, .plocha')?.parentElement || r.contentDocument.body;
    nove = ulohy.filter(u => u.reseni != null && !u.prvek.querySelector('svg, img, table')).map(u => {
      const o = el('div'); o.innerHTML = u.reseni;
      misto.append(u.prvek);
      return { q: radky(text(u.prvek)), a: radky(text(o)) };
    }).filter(u => u.q.length > 5 && u.q.length < 500 && !/zvýrazn|podtržen|obráz|barevn|klepni/i.test(u.q) && /[\p{L}\d]/u.test(u.a)).slice(0, kolik);
  } catch { /* lekce úlohy nedala */ }
  r.remove();
  if (pro !== p || id !== ramId) return;
  if (!nove.length) { stav('Z téhle lekce se otázky vybrat nedají, bývají obrázkové. Napiš vlastní, nebo použij pracovní list.'); return; }
  p.otazky.push(...nove);
  if (ulozena) uloz(); else stav('Návrh se uloží, jakmile v něm něco upravíš.');
  vykresliOtazky();
}

/* ============================================================ vykreslení přípravy */
const minut = n => `${n} ${n === 1 ? 'minuta' : n > 1 && n < 5 ? 'minuty' : 'minut'}`;
const soucet = () => p.kroky.reduce((s, k) => s + k.min, 0);
const tl = (t, co, trida = '', ikona) => { const b = el('button', trida); b.type = 'button'; if (ikona) { const i = el('span'); i.dataset.ik = ikona; b.append(i, ' '); } b.append(t); b.addEventListener('click', co); return b; };
function pole(popisek, klic, trida) {
  const l = el('label', 'ph-popisek' + (trida ? ' ' + trida : ''), popisek), t = el('textarea');
  t.rows = 2; t.value = p[klic]; t.dataset.pole = klic;
  t.addEventListener('input', () => { p[klic] = t.value; uloz(); });
  l.append(t);
  return l;
}
function odkaz(o) {
  const a = el('a', 'ph-odkaz ph-mala', o.text);
  a.href = o.url;
  return a;
}
function vykresli() {
  const c = $('priprava');
  c.hidden = false;
  const hlavaK = el('section', 'ph-karta'), h = el('div', 'ph-hlava');
  const n = el('input', 'ph-nazev'); n.value = p.nazev; n.setAttribute('aria-label', 'Název přípravy');
  n.addEventListener('input', () => { p.nazev = n.value; uloz(); });
  const akce = el('div', 'ph-akce');
  akce.append(tl('Vést hodinu', zacni, 'ph-hlavni', 'hrat'), tl('Vytisknout', () => window.print(), '', 'tisk'), tl('Kopírovat text', kopiruj, '', 'kopirovat'), tl('Uložit', uloz, '', 'ulozit'));
  h.append(n, akce);
  const dva = el('div', 'ph-dva');
  dva.append(pole('Cíl hodiny', 'cil'), pole('Pomůcky', 'pomucky'));
  hlavaK.append(h, el('p', 'ph-meta', [p.predmet, p.rocnik, TYPY[p.typ], minut(p.delka)].filter(Boolean).join(' · ')), dva);
  if (p.rvp.length) {
    const r = el('details'); r.style.marginTop = '14px';
    r.append(el('summary', null, 'Výstupy RVP ZV, které lekce rozvíjí'));
    const ul = el('ul', 'ph-rvp');
    p.rvp.forEach(([kod, t]) => { const li = el('li'); li.append(el('b', null, kod), ' ' + t); ul.append(li); });
    r.append(ul); hlavaK.append(r);
  }
  const s = el('p', 'ph-stav'); s.id = 'phStav'; s.setAttribute('role', 'status');
  hlavaK.append(s);

  const prubeh = el('section', 'ph-karta'); prubeh.id = 'prubeh';
  prubeh.append(el('h2', null, 'Průběh hodiny'));
  const osa = el('div', 'ph-osa'); osa.id = 'osa';
  const sum = el('div', 'ph-soucet'); sum.id = 'soucet'; sum.setAttribute('role', 'status');
  const ol = el('ol', 'ph-kroky'); ol.id = 'kroky';
  prubeh.append(osa, sum, ol, tl('Přidat krok', () => { p.kroky.push({ min: 5, nazev: 'Nový krok', forma: FORMY[0], popis: '', odkazy: [] }); uloz(); vykresliKroky(); $('kroky').lastElementChild.querySelector('[data-nazev]').select(); }, 'ph-pridat', 'plus'));
  prubeh.lastElementChild.style.marginTop = '12px';

  const zaver = el('section', 'ph-karta'); zaver.id = 'zaver';
  const ot = el('ul', 'ph-otazky'); ot.id = 'otazky';
  const oa = el('div', 'ph-akce');
  oa.append(tl('Přidat otázku', () => { p.otazky.push({ q: '', a: '' }); uloz(); vykresliOtazky(); $('otazky').lastElementChild.querySelector('textarea').focus(); }, '', 'plus'), tl('Vybrat z lekce', () => vyberOtazky(3), '', 'michat'));
  zaver.append(el('h2', null, 'Závěrečné otázky'), ot, oa);

  const pozn = el('section', 'ph-karta');
  pozn.append(el('h2', null, 'Po hodině'), pole('Co se povedlo, co příště jinak', 'poznamka'));
  const tisk = el('div', 'ph-tisk'); tisk.id = 'tisk';
  c.replaceChildren(hlavaK, prubeh, zaver, pozn, tisk);
  vykresliKroky(); vykresliOtazky();
}
function vykresliSoucet() {
  const s = soucet(), d = s - p.delka, e = $('soucet');
  e.className = 'ph-soucet' + (d ? ' nesedi' : '');
  e.replaceChildren(d ? `Kroky dají dohromady ${minut(s)}, hodina má ${minut(p.delka)}.` : `Celkem ${minut(s)}.`);
  if (d) e.append(tl('Přizpůsobit délce', () => { const m = rozdelMinuty(p.kroky.map(k => Math.max(1, k.min)), p.delka); p.kroky.forEach((k, i) => { k.min = m[i]; }); uloz(); vykresliKroky(); }, 'ph-mala'));
  let od = 0;
  $('osa').replaceChildren(...p.kroky.map((k, i) => {
    const a = el('a', null, k.min);
    a.href = '#krok' + i; a.style.setProperty('--m', k.min); a.title = `${k.nazev}: ${minut(k.min)}`;
    a.setAttribute('aria-label', a.title);
    a.addEventListener('click', ev => { ev.preventDefault(); $('krok' + i).scrollIntoView({ block: 'center' }); });
    return a;
  }));
  [...$('kroky').children].forEach((li, i) => { li.querySelector('[data-od]').textContent = `${od}.–${od += p.kroky[i].min}. min`; });
}
function vykresliKroky() {
  $('kroky').replaceChildren(...p.kroky.map((k, i) => {
    const li = el('li', 'ph-krok'); li.id = 'krok' + i;
    const cas = el('div', 'ph-cas'), m = el('input');
    m.type = 'number'; m.min = 1; m.max = 120; m.value = k.min; m.setAttribute('aria-label', 'Minut: ' + k.nazev);
    m.addEventListener('input', () => { const v = Math.round(Number(m.value)); if (v >= 1 && v <= 120) { k.min = v; uloz(); vykresliSoucet(); } });
    m.addEventListener('blur', () => { m.value = k.min; });
    const od = el('span'); od.dataset.od = '';
    cas.append(m, od);
    const telo = el('div'), r = el('div', 'ph-radek'), n = el('input'), f = el('select'), t = el('textarea');
    n.value = k.nazev; n.dataset.nazev = ''; n.setAttribute('aria-label', 'Název kroku');
    n.addEventListener('input', () => { k.nazev = n.value; uloz(); vykresliSoucet(); });
    [...new Set([...FORMY, k.forma])].forEach(x => f.add(new Option(x, x))); f.value = k.forma; f.setAttribute('aria-label', 'Forma práce');
    f.addEventListener('change', () => { k.forma = f.value; uloz(); });
    t.value = k.popis; t.rows = Math.min(8, Math.max(2, k.popis.split('\n').length + 1)); t.setAttribute('aria-label', 'Co se děje: ' + k.nazev);
    t.addEventListener('input', () => { k.popis = t.value; uloz(); });
    r.append(n, f);
    const pata = el('div', 'ph-pata'), pr = el('div', 'ph-presun');
    k.odkazy.forEach(o => { pata.append(odkaz(o)); if (o.qr) pata.append(tl('QR kód', () => ukazQr(o.url), 'ph-mala')); });
    const posun = (o, ikona, popis) => { const b = tl('', () => { [p.kroky[i], p.kroky[i + o]] = [p.kroky[i + o], p.kroky[i]]; uloz(); vykresliKroky(); $('krok' + (i + o)).querySelector(`[data-posun="${o}"]`)?.focus(); }, 'ph-mala'); b.textContent = ikona; b.dataset.posun = o; b.setAttribute('aria-label', popis); b.title = popis; b.disabled = !p.kroky[i + o]; return b; };
    const smaz = tl('Odebrat', () => { p.kroky.splice(i, 1); uloz(); vykresliKroky(); }, 'ph-mala');
    smaz.disabled = p.kroky.length < 2;
    pr.append(posun(-1, '↑', 'Posunout výš'), posun(1, '↓', 'Posunout níž'), smaz);
    pata.append(pr);
    telo.append(r, t, pata);
    li.append(cas, telo);
    return li;
  }));
  vykresliSoucet();
}
function vykresliOtazky() {
  $('otazky').replaceChildren(...p.otazky.map((o, i) => {
    const li = el('li');
    const t = (klic, popis) => { const x = el('textarea'); x.rows = Math.min(7, Math.max(2, o[klic].split('\n').length)); x.value = o[klic]; x.placeholder = popis; x.setAttribute('aria-label', `${popis} ${i + 1}`); x.addEventListener('input', () => { o[klic] = x.value; uloz(); }); return x; };
    li.append(t('q', 'Otázka'), t('a', 'Očekávaná odpověď'), tl('Odebrat', () => { p.otazky.splice(i, 1); uloz(); vykresliOtazky(); }, 'ph-mala'));
    return li;
  }));
}
function vykresliMoje() {
  const m = $('moje');
  if (!pripravy.length) { m.replaceChildren(); return; }
  const d = el('div', 'ph-moje'), ul = el('ul');
  pripravy.slice().sort((a, b) => b.zmeneno - a.zmeneno).forEach(x => {
    const li = el('li'), o = tl(x.nazev + ' ', () => { otevri(x); $('priprava').scrollIntoView({ block: 'start' }); });
    o.append(el('small', null, `${x.predmet} · ${TYPY[x.typ]} · ${x.delka} min · ${new Date(x.zmeneno).toLocaleDateString('cs-CZ')}`));
    const s = tl('Smazat', async () => {
      if (!await Dialog.potvrd(`Smazat přípravu „${x.nazev}“?`)) return;
      pripravy = pripravy.filter(y => y !== x); zapis(KLIC, pripravy);
      if (p === x) { p = null; $('priprava').hidden = true; }
      vykresliMoje();
    }, 'ph-mala');
    s.setAttribute('aria-label', 'Smazat přípravu ' + x.nazev);
    li.append(o, s); ul.append(li);
  });
  d.append(el('h3', null, 'Moje přípravy'), ul);
  m.replaceChildren(d);
}

/* ============================================================ tisk, text, QR */
function pripravTisk() {
  if (!p) return;
  const t = $('tisk'), tab = el('table');
  const hl = el('tr'); ['Čas', 'Forma', 'Činnost'].forEach(x => hl.append(el('th', null, x))); tab.append(hl);
  let od = 0;
  p.kroky.forEach(k => { const r = el('tr'), c = el('td'); c.append(el('b', null, k.nazev), '\n' + k.popis); r.append(el('td', null, `${od}–${od += k.min} min`), el('td', null, k.forma), c); tab.append(r); });
  t.replaceChildren(el('h1', null, p.nazev), el('div', null, [p.predmet, p.rocnik, TYPY[p.typ], minut(p.delka)].filter(Boolean).join(' · ') + '     Třída: __________  Datum: __________'));
  const cast = (n, x) => { if (x) t.append(el('h2', null, n), el('div', null, x)); };
  cast('Cíl', p.cil); cast('Pomůcky', p.pomucky);
  t.append(el('h2', null, 'Průběh'), tab);
  const ot = p.otazky.filter(o => o.q.trim());
  if (ot.length) { const ol = el('table'); ot.forEach((o, i) => { const r = el('tr'); r.append(el('td', null, i + 1 + '.'), el('td', null, ''), el('td', null, o.q)); r.children[1].remove(); r.append(el('td', null, o.a)); ol.append(r); }); [...ol.rows].forEach(r => { r.cells[1].style.whiteSpace = 'pre-line'; r.cells[1].style.width = '65%'; }); t.append(el('h2', null, 'Závěrečné otázky a odpovědi'), ol); }
  if (p.rvp.length) { t.append(el('h2', null, 'Výstupy RVP ZV')); p.rvp.forEach(([k, x]) => t.append(el('div', null, `${k}: ${x}`))); }
  t.append(el('h2', null, 'Po hodině'), p.poznamka ? el('div', null, p.poznamka) : el('div', 'linky'));
}
window.addEventListener('beforeprint', pripravTisk);
function jakoText() {
  let od = 0;
  return [p.nazev, [p.predmet, p.rocnik, TYPY[p.typ], minut(p.delka)].filter(Boolean).join(', '), '', 'Cíl: ' + p.cil, 'Pomůcky: ' + p.pomucky, '', 'Průběh hodiny',
    ...p.kroky.map(k => `${od}–${od += k.min} min  ${k.nazev} (${k.forma})\n${k.popis}\n`),
    ...(p.otazky.length ? ['Závěrečné otázky', ...p.otazky.map((o, i) => `${i + 1}. ${o.q}\n   Odpověď: ${o.a}`), ''] : []),
    ...(p.rvp.length ? ['Výstupy RVP ZV', ...p.rvp.map(([k, t]) => `${k}: ${t}`)] : [])].join('\n').trim();
}
async function kopiruj() {
  try { await navigator.clipboard.writeText(jakoText()); Dialog.info('Text přípravy je ve schránce.'); }
  catch {
    const t = el('textarea'); t.value = jakoText(); document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove();
    ok ? Dialog.info('Text přípravy je ve schránce.') : Dialog.chyba('Zkopírovat se nepodařilo. Použij tisk do PDF.');
  }
}
async function ukazQr(url) {
  if (!window.QRCode) await new Promise(ok => { const s = el('script'); s.src = 'lib/qrcode.min.js'; s.onload = s.onerror = ok; document.head.append(s); });
  const d = el('dialog', 'ph-karta'), k = el('div'), a = new URL(url, location.href).href;
  k.style.cssText = 'background:#fff;padding:18px;display:grid;place-items:center;border-radius:10px';
  d.style.cssText = 'margin:auto;color:var(--text);max-width:94vw;text-align:center';
  if (window.QRCode) new QRCode(k, { text: a, width: 340, height: 340, correctLevel: QRCode.CorrectLevel.M });
  const adr = el('p', null, a); adr.style.overflowWrap = 'anywhere';
  const z = tl('Zavřít', () => d.close(), 'ph-hlavni');
  d.append(el('h2', null, 'Zadání pro žáky'), k, adr, z);
  document.querySelector('.wrap').append(d);
  d.addEventListener('close', () => d.remove());
  d.showModal();
}

/* ============================================================ vedení hodiny
   Čas se počítá ze skutečných hodin, takže vydrží přechod do lekce, obnovení i uspaný počítač. */
let hodina = null;       // { id přípravy, krok, zacatek hodiny, krokOd } – vše v ms
let tik = 0;
const kanal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('metodus_ucitel_tabule') : null;   // stejné okno pro třídu jako Kabinet
if (kanal) kanal.onmessage = e => { if (e.data?.dotaz && hodina) vysilej(); };
const mmss = s => { const a = Math.abs(Math.round(s)); return `${s < -0.5 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };

/* Odchylka od plánu v minutách: kladná = hodina je pozadu. */
function odchylka(kroky, h, ted) {
  const mel = kroky.slice(0, h.krok).reduce((s, k) => s + k.min, 0) * 60000;
  const pres = Math.max(0, ted - h.krokOd - kroky[h.krok].min * 60000);
  return Math.round((h.krokOd - h.zacatek - mel + pres) / 60000 * 10) / 10;
}
function zacni() {
  if (!ulozena) uloz();   // rozjetá hodina se musí umět vrátit po odchodu do lekce
  const ted = Date.now();
  hodina = { id: p.id, krok: 0, zacatek: ted, krokOd: ted };
  zapis(KLIC_HODINA, hodina);
  ved();
}
function ved() {
  const v = $('vedeni');
  v.hidden = false;
  v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Vedení hodiny');
  document.querySelector('.wrap').inert = true;
  vykresliKrok();
  clearInterval(tik);
  tik = setInterval(obnovCas, 250);
}
function konecHodiny() {
  clearInterval(tik); hodina = null;
  try { localStorage.removeItem(KLIC_HODINA); } catch { /* bez úložiště */ }
  $('vedeni').hidden = true;
  document.querySelector('.wrap').inert = false;
  kanal?.postMessage({ typ: 'prazdno' });
}
function naKrok(i) {
  if (i >= p.kroky.length) { konecHodiny(); Dialog.info('Hodina je u konce. Dolů si můžeš zapsat, co příště jinak.'); return; }
  hodina.krok = i; hodina.krokOd = Date.now();
  zapis(KLIC_HODINA, hodina);
  vykresliKrok();
}
function vykresliKrok() {
  const v = $('vedeni'), k = p.kroky[hodina.krok], posledni = hodina.krok === p.kroky.length - 1;
  const h = el('div', 'v-hlava'), pravo = el('div', 'v-akce');
  pravo.append(tl('Okno pro třídu', () => window.open('ucitel.html?tabule=1', 'metodus_tabule', 'width=1280,height=720'), '', 'ukazka'), tl('Ukončit hodinu', async () => { if (await Dialog.potvrd('Ukončit vedení hodiny? Odpočet se zruší.')) konecHodiny(); }));
  h.append(el('b', null, p.nazev), pravo);
  const telo = el('div', 'v-telo'), a = el('div'), b = el('div');
  const cas = el('div', 'v-cas'); cas.id = 'vCas'; cas.setAttribute('role', 'timer');
  a.append(el('p', 'v-krok', k.nazev), el('div', 'ph-meta', `krok ${hodina.krok + 1} z ${p.kroky.length} · ${k.forma} · plán ${minut(k.min)}`), cas, el('p', 'v-text', k.popis));
  const od = el('div', 'v-akce');
  k.odkazy.forEach(o => { const x = odkaz(o); x.target = '_blank'; od.append(x); if (o.qr) od.append(tl('QR kód', () => ukazQr(o.url))); });
  a.append(od);
  if (/závěrečn/i.test(k.nazev) && p.otazky.length) { const ol = el('ol', 'v-text'); p.otazky.forEach(o => { const li = el('li', null, o.q); ol.append(li); }); a.append(ol); }
  const s = el('p', 'v-souhrn'); s.id = 'vSouhrn';
  const ul = el('ol', 'v-dal');
  p.kroky.forEach((x, i) => { const li = el('li', i < hodina.krok ? 'hotovo' : i === hodina.krok ? 'ted' : ''); li.append(el('span', null, x.nazev), el('span', null, x.min + ' min')); ul.append(li); });
  b.append(s, ul);
  telo.append(a, b);
  const pata = el('div', 'v-akce');
  const zpet = tl('Předchozí', () => naKrok(hodina.krok - 1), '', 'zpet'); zpet.disabled = !hodina.krok;
  const dal = tl(posledni ? 'Dokončit hodinu' : `Další krok: ${p.kroky[hodina.krok + 1].nazev}`, () => naKrok(hodina.krok + 1), 'ph-hlavni');
  pata.append(zpet, tl('Přidat 2 minuty', () => { hodina.krokOd += 120000; zapis(KLIC_HODINA, hodina); obnovCas(); }), dal);
  v.replaceChildren(h, telo, pata);
  obnovCas();
  dal.focus({ preventScroll: true });
}
let otiskCasu = '';
function obnovCas() {
  if (!hodina) return;
  const ted = Date.now(), k = p.kroky[hodina.krok], zbyva = k.min * 60 - (ted - hodina.krokOd) / 1000;
  const t = mmss(zbyva), otisk = hodina.krok + t;
  if (otisk === otiskCasu && $('vSouhrn').textContent) return;   // píše se jen při změně
  otiskCasu = otisk;
  $('vCas').textContent = t;
  $('vCas').className = 'v-cas' + (zbyva < 0 ? ' pres' : zbyva <= 60 ? ' dochazi' : '');
  const konec = new Date(hodina.zacatek + soucet() * 60000), o = Math.round(odchylka(p.kroky, hodina, ted));
  const s = $('vSouhrn');
  s.replaceChildren(`Konec podle plánu v ${konec.getHours()}:${String(konec.getMinutes()).padStart(2, '0')}. `);
  s.append(o > 0 ? el('span', 'zpozdeni', `Hodina je pozadu o ${o} min.`) : o < 0 ? `Máš ${-o} min k dobru.` : 'Jde to podle plánu.');
  vysilej();
}
function vysilej() {
  if (!kanal || !hodina) return;
  const k = p.kroky[hodina.krok], z = k.min * 60 - (Date.now() - hodina.krokOd) / 1000;
  // Žáci vidí název kroku a čas; přetažení se jim jako záporné číslo neukazuje.
  kanal.postMessage({ typ: 'cas', text: mmss(Math.max(0, z)).padStart(5, '0'), podil: Math.min(1, Math.max(0, z / (k.min * 60))), ukol: k.nazev, stav: z <= 0 ? 'konec' : z <= 60 ? 'dochazi' : '', popis: k.forma });
}
document.addEventListener('keydown', e => {
  if (!hodina || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); if (hodina.krok < p.kroky.length - 1) naKrok(hodina.krok + 1); }
  if ((e.key === 'ArrowLeft' || e.key === 'PageUp') && hodina.krok) { e.preventDefault(); naKrok(hodina.krok - 1); }
});

/* ============================================================ výběr lekce */
let vybrana = '', oznacena = -1;
function zvol(soubor) { vybrana = soubor; $('hledat').value = najdi(soubor)?.nazev || ''; zavriNabidku(); }
function zavriNabidku() { $('nabidka').hidden = true; $('hledat').setAttribute('aria-expanded', 'false'); $('hledat').removeAttribute('aria-activedescendant'); oznacena = -1; }
function hledejLekce(dotaz) {
  const slova = bez(dotaz).split(/\s+/).filter(Boolean);
  return LEKCE.map(l => {
    const n = bez(l.nazev), vse = bez([l.nazev, nazevPredmetu(l), rocnik(l.rocniky), ...(l.tagy || [])].join(' '));
    return [slova.every(s => vse.includes(s)) ? slova.filter(s => n.includes(s)).length * 2 + n.startsWith(slova[0]) : -1, l];
  }).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
function nabidni() {
  const q = $('hledat').value.trim(), n = $('nabidka');
  vybrana = '';
  if (!q) return zavriNabidku();
  const s = hledejLekce(q).slice(0, 12);
  oznacena = -1;
  n.replaceChildren(...s.map((l, i) => {
    const d = el('div', null, l.nazev);
    d.id = 'nab' + i; d.setAttribute('role', 'option'); d.setAttribute('aria-selected', 'false'); d.dataset.soubor = l.soubor;
    d.append(el('small', null, `${nazevPredmetu(l)}, ${rocnik(l.rocniky)}`));
    d.addEventListener('mousedown', e => { e.preventDefault(); zvol(l.soubor); });
    return d;
  }));
  if (!s.length) n.append(el('div', null, 'Nic nenalezeno. Zkus jiné slovo.'));
  n.hidden = false; $('hledat').setAttribute('aria-expanded', 'true');
}
$('hledat').addEventListener('input', nabidni);
$('hledat').addEventListener('blur', zavriNabidku);
$('hledat').addEventListener('keydown', e => {
  const m = [...$('nabidka').querySelectorAll('[role=option]')];
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && m.length && !$('nabidka').hidden) {
    e.preventDefault();
    oznacena = e.key === 'ArrowDown' ? (oznacena + 1) % m.length : (Math.max(oznacena, 0) - 1 + m.length) % m.length;
    m.forEach((x, i) => x.setAttribute('aria-selected', i === oznacena));
    m[oznacena].scrollIntoView({ block: 'nearest' });
    $('hledat').setAttribute('aria-activedescendant', m[oznacena].id);
  } else if (e.key === 'Enter') { e.preventDefault(); if (!$('nabidka').hidden && m.length) zvol(m[Math.max(0, oznacena)].dataset.soubor); else $('sestavit').click(); }
  else if (e.key === 'Escape') zavriNabidku();
});
$('sestavit').addEventListener('click', async () => {
  if (!vybrana && $('hledat').value.trim()) vybrana = hledejLekce($('hledat').value)[0]?.soubor || '';
  if (!vybrana) { Dialog.info('Nejdřív vyber lekci.'); $('hledat').focus(); return; }
  $('sestavit').disabled = true;
  try { await sestav(vybrana); } finally { $('sestavit').disabled = false; }
});

/* Uvnitř rozcestníku Metodusu otevírá stránky jeho plocha; adresy s parametrem jdou přímo v rámu. */
document.addEventListener('click', e => {
  const a = e.target.closest('a.ph-odkaz');
  if (!a || !V_RAMU || a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const u = a.getAttribute('href');
  if (/[?#]/.test(u)) return;
  e.preventDefault();
  parent.postMessage({ otevri: 'obsah/' + u }, location.protocol === 'file:' ? '*' : location.origin);
});

(async () => {
  vykresliMoje();
  const h = cti(KLIC_HODINA, null), bezi = h && pripravy.find(x => x.id === h.id);
  if (bezi && Date.now() - h.zacatek < 4 * 3600000 && bezi.kroky[h.krok]) { otevri(bezi); hodina = h; ved(); return; }
  const chce = new URLSearchParams(location.search).get('lekce'), soubor = chce && 'obsah/' + chce.replace(/\.html$/, '') + '.html';
  if (!soubor || !najdi(soubor)) return;
  const mam = pripravy.filter(x => x.lekce === soubor).sort((a, b) => b.zmeneno - a.zmeneno)[0];
  if (mam) otevri(mam); else await sestav(soubor);
  if (location.hash === '#zaver') $('zaver').scrollIntoView();
})();
