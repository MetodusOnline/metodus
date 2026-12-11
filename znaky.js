/* ============================================================
   znaky.js – obrázky místo velkých emoji v úlohách (10. 12. 2026)

   Emoji, které v úloze zastupuje obrázek (velké písmo, aspoň 22 px), vypadá na každém zařízení
   jinak a novější znaky (kámen, žížala, pero, medúza) se na starších školních počítačích
   nezobrazí vůbec. Tento skript je nahradí vlastní akvarelovou dlaždicí ve stylu ikon stránek:
   obsah/img/znaky/<kódy znaků>.webp, seznam generuje tools/znaky_archy.py.

   Nahrazuje jen emoji ze seznamu: ve velkém písmu kdekoli a od 11. 12. 2026 také v ovládacích
   prvcích simulací (tlačítka, popisky posuvníků, přepínače, záhlaví tabulek) v jakékoli velikosti –
   tam má dlaždice třídu znak-ovl. Drobné emoji v běžném textu a značky (✅ ❌ ⚠️ šipky) nechává být.
   Akční emoji ovládání (tisk, uložit, hledat…) patří čárovým ikonám z ik.js; viz dělbu práce tam. Obrázek má alt s českým názvem,
   takže čtečka obrazovky čte „kámen“, ne název emoji v jazyce systému. Původní znak zůstává
   v textu prvku (skrytý), takže textContent se nemění.

   Vypnutí na místě: atribut data-znaky-nechat na prvku nebo předkovi.
   Načítá ho kostra.js; stránka bez kostry si ho může načíst sama (<script src="../znaky.js" defer>).
   ============================================================ */
(function () {
  'use strict';
  if (window.MetodusZnaky) return;

  /* ZNAKY-ZACATEK (generuje tools/znaky_archy.py) */
  const ZNAKY = {"📜":["1f4dc","svitek"],"🪨":["1faa8","kámen"],"⚖":["2696","váhy"],"🧱":["1f9f1","cihly"],"🔥":["1f525","oheň"],"💧":["1f4a7","kapka vody"],"📖":["1f4d6","otevřená kniha"],"🏛":["1f3db","budova se sloupy"],"🌲":["1f332","jehličnatý strom"],"📦":["1f4e6","krabice"],"🌧":["1f327","déšť"],"🛡":["1f6e1","štít"],"🌱":["1f331","klíček"],"👂":["1f442","ucho"],"🔬":["1f52c","mikroskop"],"📐":["1f4d0","trojúhelník s ryskou"],"🎭":["1f3ad","divadelní masky"],"🍄":["1f344","muchomůrka"],"🗺":["1f5fa","mapa"],"🐾":["1f43e","stopy tlapek"],"☀":["2600","slunce"],"🚗":["1f697","auto"],"🗓":["1f5d3","kalendář"],"⚙":["2699","ozubené kolo"],"⚔":["2694","zkřížené meče"],"🧸":["1f9f8","plyšový medvídek"],"🧊":["1f9ca","kostka ledu"],"🏢":["1f3e2","kancelářská budova"],"🏘":["1f3d8","domy"],"🌊":["1f30a","vlna"],"🪞":["1fa9e","zrcadlo"],"💨":["1f4a8","vítr"],"🕐":["1f550","hodiny"],"🛟":["1f6df","záchranný kruh"],"🌿":["1f33f","větvička"],"🪱":["1fab1","žížala"],"🗳":["1f5f3","volební urna"],"🧂":["1f9c2","solnička"],"🚪":["1f6aa","dveře"],"🍬":["1f36c","bonbon"],"🌍":["1f30d","zeměkoule"],"🔑":["1f511","klíč"],"⛈":["26c8","bouřka"],"📚":["1f4da","knihy"],"👑":["1f451","koruna"],"🦗":["1f997","kobylka"],"🖋":["1f58b","plnicí pero"],"📏":["1f4cf","pravítko"],"🐦":["1f426","pták"],"🌫":["1f32b","mlha"],"🪼":["1fabc","medúza"],"🪸":["1fab8","korál"],"🫀":["1fac0","srdce"],"🪶":["1fab6","ptačí pero"],"🪵":["1fab5","poleno"],"🍄‍🟫":["1f344-200d-1f7eb","hřib"],"🐸":["1f438","žába"],"🌳":["1f333","listnatý strom"],"🌼":["1f33c","kopretina"],"🌾":["1f33e","obilí"],"🍀":["1f340","čtyřlístek"],"🐝":["1f41d","včela"],"🦴":["1f9b4","kost"],"🥦":["1f966","brokolice"],"🦷":["1f9b7","zub"],"👕":["1f455","tričko"],"🐕":["1f415","pes"],"🍂":["1f342","podzimní listí"],"🛋":["1f6cb","pohovka"],"🛏":["1f6cf","postel"],"🛁":["1f6c1","vana"],"🍳":["1f373","pánev s vejcem"],"🍽":["1f37d","talíř s příborem"],"🚿":["1f6bf","sprcha"],"🥣":["1f963","miska se lžící"],"🌻":["1f33b","slunečnice"],"👅":["1f445","jazyk"],"👁":["1f441","oko"],"✋":["270b","ruka"],"👃":["1f443","nos"],"🚓":["1f693","policejní auto"],"🚒":["1f692","hasičské auto"],"🚑":["1f691","sanitka"],"🏃":["1f3c3","běžec"],"📍":["1f4cd","špendlík na mapě"],"🌬":["1f32c","foukající vítr"],"🐌":["1f40c","hlemýžď"],"🐞":["1f41e","slunéčko"],"🐜":["1f41c","mravenec"],"🐙":["1f419","chobotnice"],"🦠":["1f9a0","mikrob"],"🧼":["1f9fc","mýdlo"],"🌋":["1f30b","sopka"],"⛰":["26f0","hora"],"🧭":["1f9ed","kompas"],"🌡":["1f321","teploměr"],"⛓":["26d3","řetěz"],"⚡":["26a1","blesk"],"🎒":["1f392","školní batoh"],"🥫":["1f96b","konzerva"],"❄":["2744","sněhová vločka"],"🦉":["1f989","sova"],"🕊":["1f54a","holubice"],"🖥":["1f5a5","monitor"],"⚽":["26bd","fotbalový míč"],"🌙":["1f319","měsíc"],"🌹":["1f339","růže"],"🍞":["1f35e","chléb"],"🕯":["1f56f","svíčka"],"🏖":["1f3d6","pláž"],"🐟":["1f41f","ryba"],"🦋":["1f98b","motýl"],"⏱":["23f1","stopky"],"🚴":["1f6b4","cyklista"],"🏹":["1f3f9","luk a šíp"],"🐎":["1f40e","kůň"],"🏙":["1f3d9","velkoměsto"],"🏰":["1f3f0","hrad"],"📝":["1f4dd","zápisník s tužkou"],"🏭":["1f3ed","továrna"],"💡":["1f4a1","žárovka"],"💻":["1f4bb","notebook"],"🍲":["1f372","hrnec s jídlem"],"🫧":["1fae7","bubliny"],"📱":["1f4f1","mobilní telefon"],"🧪":["1f9ea","zkumavka"],"🦔":["1f994","ježek"],"🕳":["1f573","díra"],"🐿":["1f43f","veverka"],"🦌":["1f98c","jelen"],"🐗":["1f417","divočák"],"🐇":["1f407","zajíc"],"🦅":["1f985","orel"],"🖨":["1f5a8","tiskárna"],"🧠":["1f9e0","mozek"],"📸":["1f4f8","fotoaparát s bleskem"],"🖼":["1f5bc","obraz v rámu"],"🛒":["1f6d2","nákupní vozík"],"🚉":["1f689","nádraží"],"🎵":["1f3b5","nota"],"🍭":["1f36d","lízátko"],"☕":["2615","šálek"],"🚦":["1f6a6","semafor"],"🍏":["1f34f","zelené jablko"],"🍦":["1f366","zmrzlina"],"🏡":["1f3e1","dům se zahradou"],"🌷":["1f337","tulipán"],"🐣":["1f423","kuřátko"],"🧤":["1f9e4","rukavice"],"🥚":["1f95a","vejce"],"🧹":["1f9f9","koště"],"⛺":["26fa","stan"],"⛪":["26ea","kostel"],"🦁":["1f981","lev"],"⛏":["26cf","krumpáč"],"🧺":["1f9fa","koš"],"📗":["1f4d7","zelená kniha"],"🪟":["1fa9f","okno"],"🔨":["1f528","kladivo"],"🍎":["1f34e","červené jablko"],"🪑":["1fa91","židle"],"🥛":["1f95b","sklenice mléka"],"🩸":["1fa78","kapka krve"],"🌀":["1f300","vír"],"📺":["1f4fa","televize"],"🚲":["1f6b2","jízdní kolo"],"🔩":["1f529","šroub s maticí"],"🧴":["1f9f4","lahvička"],"🌉":["1f309","most"],"🎩":["1f3a9","cylindr"],"📰":["1f4f0","noviny"],"🧬":["1f9ec","DNA"],"🧫":["1f9eb","Petriho miska"],"🛢":["1f6e2","barel"],"👟":["1f45f","teniska"],"🦇":["1f987","netopýr"],"🦫":["1f9ab","bobr"],"🐭":["1f42d","myš"],"🦊":["1f98a","liška"],"🐆":["1f406","levhart"],"🐰":["1f430","králík"],"🦢":["1f9a2","labuť"],"🖱":["1f5b1","počítačová myš"],"🎤":["1f3a4","mikrofon"],"📷":["1f4f7","fotoaparát"],"🔊":["1f50a","reproduktor"],"🎧":["1f3a7","sluchátka"],"💾":["1f4be","disketa"],"🎮":["1f3ae","herní ovladač"],"🔐":["1f510","zámek s klíčem"],"🏺":["1f3fa","amfora"],"🚶":["1f6b6","chodec"],"🧅":["1f9c5","cibule"],"🔔":["1f514","zvonek"],"🎆":["1f386","ohňostroj"],"🦓":["1f993","zebra"],"🎹":["1f3b9","klávesy"],"🚂":["1f682","lokomotiva"],"🍓":["1f353","jahoda"],"🍯":["1f36f","med"],"🍵":["1f375","čaj"],"🥨":["1f968","preclík"],"🧄":["1f9c4","česnek"],"🥐":["1f950","croissant"],"🍊":["1f34a","pomeranč"],"🧽":["1f9fd","houbička"],"🥁":["1f941","buben"],"💎":["1f48e","diamant"],"🐠":["1f420","tropická ryba"],"🐍":["1f40d","had"],"🦎":["1f98e","ještěrka"],"🐢":["1f422","želva"],"📌":["1f4cc","připínáček"],"🫐":["1fad0","borůvky"],"🪷":["1fab7","leknín"],"🐹":["1f439","křeček"],"🕷":["1f577","pavouk"],"🦞":["1f99e","rak"],"🦀":["1f980","krab"],"🐛":["1f41b","housenka"],"☔":["2614","deštník"],"🎃":["1f383","dýně"],"🪁":["1fa81","papírový drak"],"🌰":["1f330","kaštan"],"⛄":["26c4","sněhulák"],"🎄":["1f384","vánoční stromek"],"⛸":["26f8","brusle"],"🍒":["1f352","třešně"],"🏊":["1f3ca","plavec"],"🦆":["1f986","kachna"],"🛷":["1f6f7","sáňky"],"🎿":["1f3bf","lyže"],"🧣":["1f9e3","šála"],"🏒":["1f3d2","hokejka"],"🕌":["1f54c","mešita"],"🏯":["1f3ef","japonský hrad"],"🐪":["1f42a","velbloud"],"🧰":["1f9f0","kufřík s nářadím"],"🪙":["1fa99","mince"],"🥪":["1f96a","sendvič"],"💰":["1f4b0","měšec"],"🍚":["1f35a","miska rýže"],"⏰":["23f0","budík"],"🧀":["1f9c0","sýr"],"🖊":["1f58a","propiska"],"🦪":["1f9aa","škeble"],"🔌":["1f50c","zástrčka"],"🫛":["1fadb","hrachový lusk"],"🔮":["1f52e","křišťálová koule"],"🐂":["1f402","býk"],"🥔":["1f954","brambora"],"🐈":["1f408","kočka"],"🥄":["1f944","lžíce"],"🎺":["1f3ba","trubka"],"🧶":["1f9f6","klubko vlny"],"🍾":["1f37e","láhev"],"🐺":["1f43a","vlk"],"🏟":["1f3df","stadion"],"🗝":["1f5dd","starý klíč"],"☎":["260e","telefon"],"🏞":["1f3de","krajina"],"🚢":["1f6a2","loď"],"🌸":["1f338","květ třešně"],"🏥":["1f3e5","nemocnice"],"🏫":["1f3eb","škola"],"👻":["1f47b","strašidlo"],"🛍":["1f6cd","nákupní tašky"],"🪣":["1faa3","kbelík"],"🧩":["1f9e9","dílek skládačky"],"🌅":["1f305","východ slunce"],"🌈":["1f308","duha"],"🍋":["1f34b","citron"],"🍫":["1f36b","čokoláda"],"🐱":["1f431","kočka"],"🩺":["1fa7a","stetoskop"],"✉":["2709","obálka"],"📋":["1f4cb","podložka s papírem"],"🎻":["1f3bb","housle"],"🧵":["1f9f5","špulka nití"],"🍌":["1f34c","banán"],"🐄":["1f404","kráva"],"🐶":["1f436","pes"],"🧥":["1f9e5","kabát"],"🪥":["1faa5","zubní kartáček"],"🚙":["1f699","terénní auto"],"🏔":["1f3d4","zasněžená hora"],"⌨":["2328","klávesnice"],"✂":["2702","nůžky"],"🥕":["1f955","mrkev"],"🍐":["1f350","hruška"],"🐷":["1f437","prase"],"🐑":["1f411","ovce"],"🐮":["1f42e","kráva"],"🍅":["1f345","rajče"],"🥒":["1f952","okurka"],"🐘":["1f418","slon"],"🐒":["1f412","opice"],"🦒":["1f992","žirafa"],"🐻":["1f43b","medvěd"],"🧲":["1f9f2","magnet"],"🪓":["1fa93","sekera"],"🔦":["1f526","baterka"],"🧮":["1f9ee","počitadlo"],"🥾":["1f97e","pohorka"],"🪴":["1fab4","květina v květináči"],"🌴":["1f334","palma"],"🐐":["1f410","koza"],"👓":["1f453","brýle"],"🧢":["1f9e2","kšiltovka"],"🧃":["1f9c3","krabička džusu"],"🍕":["1f355","pizza"],"🚚":["1f69a","nákladní auto"],"✈":["2708","letadlo"],"☁":["2601","mrak"],"⭐":["2b50","hvězda"],"🔭":["1f52d","dalekohled"],"🔎":["1f50e","lupa"],"🚀":["1f680","raketa"],"🚁":["1f681","vrtulník"],"🚜":["1f69c","traktor"],"🚆":["1f686","vlak"],"🚌":["1f68c","autobus"],"🚏":["1f68f","zastávka"],"⛵":["26f5","plachetnice"],"⚓":["2693","kotva"],"🎯":["1f3af","terč"],"🎨":["1f3a8","malířská paleta"],"🎲":["1f3b2","hrací kostka"],"✏":["270f","tužka"],"🔒":["1f512","zámek"],"💊":["1f48a","lék"],"🥤":["1f964","kelímek s brčkem"],"🫙":["1fad9","zavařovací sklenice"],"🥇":["1f947","zlatá medaile"],"🎖":["1f396","vyznamenání"],"👔":["1f454","košile s kravatou"],"🌕":["1f315","úplněk"],"🪐":["1fa90","planeta s prstencem"],"🐯":["1f42f","tygr"],"💀":["1f480","lebka"],"🗿":["1f5ff","kamenná socha"],"⚱":["26b1","urna"],"🫒":["1fad2","olivy"],"⚗":["2697","křivule"],"🔱":["1f531","trojzubec"],"👨":["1f468","muž"],"👩":["1f469","žena"],"👦":["1f466","chlapec"],"👧":["1f467","dívka"],"👵":["1f475","babička"],"👴":["1f474","dědeček"],"👶":["1f476","miminko"],"🔧":["1f527","klíč na matice"],"👪":["1f46a","rodina"],"🔋":["1f50b","baterie"],"🔘":["1f518","tlačítko"],"☄":["2604","kometa"],"🌓":["1f313","Měsíc v první čtvrti"],"🌗":["1f317","Měsíc v poslední čtvrti"],"🌑":["1f311","Měsíc v novu"],"🏦":["1f3e6","banka"],"💳":["1f4b3","platební karta"],"🏆":["1f3c6","pohár pro vítěze"],"📽":["1f4fd","promítačka"],"🏗":["1f3d7","jeřáb"],"💪":["1f4aa","paže se svalem"],"🪀":["1fa80","jojo"],"🎱":["1f3b1","kulečníková koule"],"🌌":["1f30c","galaxie"],"⚛":["269b","atom"],"🍃":["1f343","lístky ve větru"],"🗼":["1f5fc","stožár vysokého napětí"],"🚧":["1f6a7","zábrana"],"🚩":["1f6a9","praporek"],"🗜":["1f5dc","svěrák"],"♨":["2668","horká pára"],"🏠":["1f3e0","dům"],"🎓":["1f393","absolventská čepice"],"🌪":["1f32a","tornádo"],"🛑":["1f6d1","značka stůj"],"📈":["1f4c8","rostoucí graf"],"📉":["1f4c9","klesající graf"],"💭":["1f4ad","myšlenková bublina"],"🗣":["1f5e3","mluvící člověk"],"🔍":["1f50e","lupa"],"🐅":["1f42f","tygr"],"🛩":["2708","letadlo"],"🛫":["2708","letadlo"],"☂":["2614","deštník"],"🚔":["1f693","policejní auto"],"🐈‍⬛":["1f408","kočka"],"📅":["1f5d3","kalendář"],"🌏":["1f30d","zeměkoule"],"🌎":["1f30d","zeměkoule"],"🕰":["1f550","hodiny"],"🌔":["1f315","úplněk"],"🌞":["2600","slunce"],"🖐":["270b","ruka"],"🌐":["1f30d","zeměkoule"]};
  /* ZNAKY-KONEC */

  const klice = Object.keys(ZNAKY);
  const skript = document.currentScript;
  const zdroj = (skript && skript.src) || document.querySelector('script[src*="znaky.js"]')?.src;
  const KOREN = zdroj ? new URL('.', zdroj) : new URL('../', location.href);
  const adresa = kod => new URL('obsah/img/znaky/' + kod + '.webp', KOREN).href;
  const NEJMENSI = 22;                       // px – menší emoji je součást textu, ne obrázek
  // ovládání simulací: tady emoji zastupuje věc (💧 Přidat vodu), nahrazuje se v každé velikosti
  const OVLADANI = 'button, label, summary, legend, th, [role="tab"], .tab, .btn, .ovladani, a.odkaz, a.tlacitko, nav.jump a, .toolbar a';
  // odkaz v liště mezi tlačítky (🪐 Sluneční soustava vedle 🔄 Rotace) je taky ovládání
  const vListe = e => { const a = e.closest('a'); return !!a && !!a.parentElement && !!a.parentElement.querySelector(':scope > button'); };
  const MIMO = '.kostra, .kostra-zapati, #autor-podpis, script, style, textarea, input, select, option, [contenteditable], [data-znaky-nechat], svg, .znak-obal';

  // nejdelší napřed, ať se 🍄‍🟫 nenajde jako 🍄
  const vzor = klice.length
    ? new RegExp('(' + klice.sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?', 'gu')
    : null;

  function obrazek(emoji, vOvladani) {
    const [kod, nazev] = ZNAKY[emoji];
    const img = document.createElement('img');
    img.className = vOvladani ? 'znak znak-ovl' : 'znak';
    img.src = adresa(kod);
    img.alt = nazev;
    img.draggable = false;
    img.decoding = 'async';
    // Původní znak zůstává v textu prvku (neviditelně), aby se nezměnil textContent –
    // některé úlohy podle něj poznávají kartu nebo odpověď. Čtečka čte jen alt obrázku.
    const obal = document.createElement('span');
    obal.className = 'znak-obal';
    const text = document.createElement('span');
    text.className = 'znak-text';
    text.setAttribute('aria-hidden', 'true');
    text.textContent = emoji;
    obal.append(img, text);
    // kdyby soubor chyběl, vrátí se původní znak
    img.addEventListener('error', () => obal.replaceWith(document.createTextNode(emoji)), { once: true });
    return obal;
  }

  function nahradUzel(uzel) {
    const rodic = uzel.parentElement;
    if (!rodic || rodic.closest(MIMO)) return;
    const text = uzel.nodeValue;
    vzor.lastIndex = 0;
    if (!vzor.test(text)) return;
    const male = parseFloat(getComputedStyle(rodic).fontSize) < NEJMENSI;
    const vOvladani = male && (!!rodic.closest(OVLADANI) || vListe(rodic));
    if (male && !vOvladani) return;
    const kusy = document.createDocumentFragment();
    let konec = 0, m, zmena = false;
    vzor.lastIndex = 0;
    while ((m = vzor.exec(text))) {
      // část složeného emoji (👩‍🏫, 🏳️‍🌈) není samostatný znak – nechat celé být
      if (text[m.index - 1] === '\u200D' || text[m.index + m[0].length] === '\u200D') continue;
      if (m.index > konec) kusy.append(text.slice(konec, m.index));
      kusy.append(obrazek(m[1], vOvladani));
      konec = m.index + m[0].length;
      zmena = true;
    }
    if (!zmena) return;
    if (konec < text.length) kusy.append(text.slice(konec));
    uzel.replaceWith(kusy);
  }

  function projdi(koren) {
    if (!vzor || !koren) return;
    const w = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT);
    const uzly = [];
    let n;
    while ((n = w.nextNode())) if (n.nodeValue.length > 1 || n.nodeValue.codePointAt(0) > 0x2000) uzly.push(n);
    uzly.forEach(nahradUzel);
  }

  let ceka = false;
  function naplanuj() {
    if (ceka) return;
    ceka = true;
    requestAnimationFrame(() => { ceka = false; projdi(document.body); });
  }

  function start() {
    if (!vzor) return;
    projdi(document.body);
    new MutationObserver(naplanuj).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.MetodusZnaky = { ZNAKY, projdi, adresa };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
