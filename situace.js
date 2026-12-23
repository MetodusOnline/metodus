/* situace.js – obrázek místa k rozhovoru (AJ, NJ, FJ). Pozná místo podle českého názvu v zadání
   („V restauraci – po jídle“) a dá scénu vedle replik. Neznámé místo = jen repliky bez obrázku.
   Obrázky: obsah/img/aj/situace-*.webp (bez textu, slouží všem jazykům). Použití: Situace.obal(misto, htmlReplik) */
const Situace = (() => {
  const MISTA = [
    [/pekárn|u pultu/i, 'pekarna', 'Prodavač podává dívce přes pult papírový sáček, vedle leží chléb a sýr.'],
    [/restaurac|kavárn/i, 'restaurace', 'Číšník s bločkem stojí u stolu, kde sedí kluk s maminkou.'],
    [/nádraží/i, 'nadrazi', 'Cestující s kufrem mluví u okénka s pokladní, vzadu stojí vlak.'],
    [/letišt/i, 'letiste', 'Rodina s kufrem stojí na letišti u přepážky.'],
    [/lékař/i, 'lekar', 'Lékařka mluví s klukem, který se drží za krk.'],
    [/ulici/i, 'ulice', 'Dívka s batohem se ptá paní na cestu, paní ukazuje směr.'],
    [/schůzk/i, 'schuzka', 'Dva kamarádi se domlouvají před školou.'],
    [/obchod|u pokladny/i, 'obchod', 'Prodavačka ukazuje dívce v obchodě s oblečením zelený svetr.'],
  ];
  const najdi = misto => MISTA.find(([r]) => r.test(misto));
  function obal(misto, repliky, potraviny) {
    const m = potraviny ? MISTA[0] : najdi(misto);
    if (!m) return repliky;
    return `<div class="situace-s-obrazem"><img class="situace-obr" src="img/aj/situace-${m[1]}.webp" alt="${m[2]}" width="560" height="560" decoding="async">${repliky}</div>`;
  }
  return { obal };
})();
