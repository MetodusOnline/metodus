/* Service worker webu Metodus.
   Jádro (index, katalog, styly) se předcachuje; jednotlivé aplikace
   se cachují průběžně při prvním otevření (stale-while-revalidate),
   takže offline fungují lekce s uloženými potřebnými soubory.
   Externí zdroje ani živá data tento worker neukládá. */
/* Při větší aktualizaci webu zvyš číslo verze — stará cache se u návštěvníků
   smaže a vše se stáhne čerstvé (jinak SWR ukáže novou verzi až na druhé načtení). */
const PREFIX = 'metodus-';
const CACHE = PREFIX + 'v208';
const JADRO = [
  './',
  './index.html',
  './apps.js',
  './propojeni.css',
  './prubeh.js',
  './common.css',
  './sepia.css',      // motivy importované z common.css
  './sepia-tmava.css',
  './knihovna.css',
  './skola.css',
  './nocni-skola.css',
  './kontrast.css',
  './obsah/textures/recyklovany-papir.webp',
  './obsah/textures/knihovna-drevo.webp',
  './obsah/textures/tabule-krida.webp',
  './theme.js',
  './podpis.js',
  './dialog.js',
  './rec.js',
  './uloha.js',
  './vyjmenovana.js',
  './procvic.js',
  './rekord.js',
  './projektor.js',   // režim projektor (rozcestník i prezentace)
  './pisemne.js',
  './mapy.js',
  './vyuka.css',
  './kostra.js',      // společná kostra každé lekce (hlavička, fáze, rodina)
  './kostra.css',
  './vyklad.js',     // společný výklad a vedený příklad
  './vyklad.css',
  './ik.js',             // čárové ikony ovládání
  './znaky.js',
  './kresby.js',
  './kresby.css',          // obrázky místo velkých emoji v úlohách (obsah/img/znaky/*.webp se ukládají při prvním zobrazení)
  './barvy-predmetu.js',   // pastelové barvy předmětů (Nastavení)
  './ikony.js',            // seznam vlastních ikon stránek (obsah/img/ikony/*.webp se ukládají při prvním zobrazení)
  './nazor.js',       // knihovna názorných prvků (osa, proužek, věta, časová osa)
  './nazor.css',
  './badani.js',      // úkoly k modelu u simulací (předpověz → vyzkoušej → vysvětli)
  './badani.css',
  './osa-kviz.js',    // společný kvíz obou časových os
  './slovicka.js',    // slovíčka cizích jazyků (přehled, kartičky, série)
  './slovicka.css',
  './situace.js',     // obrázek místa k rozhovorům AJ, NJ, FJ
  './data/udalosti.js',      // společná data rodin témat
  './data/staty.js',
  './data/rvp.json',         // výstupy RVP ZV u lekcí (Pro učitele, Osnova)
  './data/horniny.js',
  './data/sady.js',
  './data/tisnova_cisla.js',
  './data/obrazky-stranky.json',  // které stránky mají převzaté obrázky (malý seznam)
  './data/obrazky-zdroje.json',   // zdroje převzatých obrázků (kostra.js)
  './fonty/playwrite-cz.woff2',   // školní psací písmo (cj1_pismena)
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.svg',
  './favicon.ico',
  './logo.svg',        // značka v hlavičce (CSS maska)
  './obsah/prehled.html',
  './obsah/predmety-obrazky.js',   // dlaždice předmětů na úvodu (i offline)
  './obsah/predmety-obrazky.css',
  './obsah/img/00/uvod-ilustrace.webp',   // úvodní ilustrace Přehledu
  './obsah/img/00/prehled-atom.webp',
  './obsah/img/00/prehled-banka.webp',
  './obsah/img/00/prehled-domek-strom.webp',
  './obsah/img/00/prehled-globus.webp',
  './obsah/img/00/prehled-housle.webp',
  './obsah/img/00/prehled-hrad.webp',
  './obsah/img/00/prehled-karticky.webp',
  './obsah/img/00/prehled-kniha-pero.webp',
  './obsah/img/00/prehled-list-bunka.webp',
  './obsah/img/00/prehled-lupa-mapa.webp',
  './obsah/img/00/prehled-notebook.webp',
  './obsah/img/00/prehled-slovniky.webp',
  './obsah/img/00/prehled-teleso-pravitko.webp',
  './obsah/img/00/prehled-vahy.webp',
  './obsah/predmet.html',
  './obsah/nastaveni.html',
  './obsah/osnova.html',
  './obsah/predstaveni.html',
  './obsah/info.css',          // informační stránky
  './obsah/info.js',
  './obsah/o_projektu.html',
  './obsah/napoveda.html',
  './obsah/soukromi.html',
  './obsah/licence.html',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(JADRO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // Mazat jen VLASTNÍ staré cache – na stejném originu mohou běžet
      // i jiné service workery a jejich cache se nás netýkají.
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith(PREFIX) && k !== CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // externí API (počasí apod.) necháváme být

  e.respondWith(
    caches.open(CACHE).then(async cache => {
      // Stránka otevřená s parametrem (např. ucitel.html?tabule=1 – okno pro
      // třídu) je v cache uložená bez něj; bez ignoreSearch by offline spadla.
      const cached = await cache.match(e.request)
        || (url.search ? await cache.match(e.request, { ignoreSearch: true }) : undefined);
      const zeSite = fetch(e.request)
        .then(resp => {
          if (resp.ok) cache.put(e.request, resp.clone());
          return resp;
        })
        // offline a stránka není v cache -> respondWith(undefined) by
        // vrátil bílou chybovou stránku; místo toho srozumitelná hláška
        .catch(() => cached || new Response(
          '<!DOCTYPE html><html lang="cs"><meta charset="UTF-8">' +
          '<meta name="viewport" content="width=device-width, initial-scale=1">' +
          '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
          'background:#1a1a1a;color:#e0e0e0;font-family:sans-serif;text-align:center;padding:20px">' +
          '<div><h1 style="font-size:1.2rem">Stránka není dostupná bez internetu</h1>' +
          '<p style="color:#888;margin-top:8px">Tato stránka se uloží při prvním otevření online.</p></div></body></html>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        ));
      return cached || zeSite;
    })
  );
});
