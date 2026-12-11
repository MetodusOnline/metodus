/* ===============================================================
   kresby.js – společná sada kreslených prvků pro SVG scény
   ---------------------------------------------------------------
   Laboratorní sklo, nádoby s kapalinou, tělesa, zdroje tepla…
   Každá funkce vrací kus SVG (řetězec) v souřadnicích scény, takže
   ji stránka vloží do vlastního <svg> mezi své popisky a šipky.
   Barvy a čáry jsou v kresby.css (proměnné --kr-*, světlý i tmavý motiv).

   Nádoby vracejí objekt se třemi částmi, aby šlo obsah (částice,
   krystaly) nakreslit DOVNITŘ, tedy mezi zadní a přední stěnu:
     const k = Kresby.kadinka({ x: 40, y: 30, w: 120, h: 150, hladina: 0.6 });
     svg.innerHTML = k.zad + castice + k.pred;      // nebo jen `${k}`
     k.vnitrek = { x1, x2, y1 (hladina), y2 (dno), cx }   // kam se vejde obsah

   Přechody (lesk skla, hloubka kapaliny, kov…) jsou v jednom skrytém
   <svg id="kresby-defs">, které se do stránky vloží samo při prvním
   použití; odkazy url(#kr-g-…) platí v celém dokumentu.
   =============================================================== */
const Kresby = (function () {
  const z = x => Math.round(x * 10) / 10;

  /* ---- sdílené přechody ------------------------------------------------ */
  const DEFS = `<svg id="kresby-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden"><defs>
    <linearGradient id="kr-g-sklo" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" class="kr-s-sklo" stop-opacity=".5"/><stop offset=".2" class="kr-s-sklo" stop-opacity=".12"/>
      <stop offset=".72" class="kr-s-sklo" stop-opacity=".06"/><stop offset="1" class="kr-s-sklo" stop-opacity=".38"/>
    </linearGradient>
    <linearGradient id="kr-g-hloubka" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#00213f" stop-opacity=".28"/>
    </linearGradient>
    <linearGradient id="kr-g-valec" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".28" stop-color="#fff" stop-opacity=".3"/>
      <stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </linearGradient>
    <linearGradient id="kr-g-shora" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".2"/>
    </linearGradient>
    <radialGradient id="kr-g-lesk" cx=".34" cy=".3" r=".8">
      <stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".32" stop-color="#fff" stop-opacity=".1"/>
      <stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </radialGradient>
    <linearGradient id="kr-g-kov" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" class="kr-s-kov1"/><stop offset=".5" class="kr-s-kov2"/><stop offset="1" class="kr-s-kov3"/>
    </linearGradient>
    <linearGradient id="kr-g-zar" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" class="kr-s-zar1"/><stop offset="1" class="kr-s-zar2"/>
    </linearGradient>
    <radialGradient id="kr-g-plamen" cx=".5" cy=".78" r=".8">
      <stop offset="0" stop-color="#ffe680"/><stop offset=".45" stop-color="#ffa62b"/><stop offset="1" stop-color="#e8431f"/>
    </radialGradient>
    <radialGradient id="kr-g-slunce" cx=".42" cy=".38" r=".7">
      <stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffc93c"/><stop offset="1" stop-color="#f59e1b"/>
    </radialGradient>
    <radialGradient id="kr-g-k-cervena" cx=".36" cy=".32" r=".75"><stop offset="0" class="kr-s-k-cervena-1"/><stop offset=".5" class="kr-s-k-cervena-2"/><stop offset="1" class="kr-s-k-cervena-3"/></radialGradient>
    <radialGradient id="kr-g-k-seda" cx=".36" cy=".32" r=".75"><stop offset="0" class="kr-s-k-seda-1"/><stop offset=".5" class="kr-s-k-seda-2"/><stop offset="1" class="kr-s-k-seda-3"/></radialGradient>
    <radialGradient id="kr-g-k-modra" cx=".36" cy=".32" r=".75"><stop offset="0" class="kr-s-k-modra-1"/><stop offset=".5" class="kr-s-k-modra-2"/><stop offset="1" class="kr-s-k-modra-3"/></radialGradient>
    <radialGradient id="kr-g-k-zluta" cx=".36" cy=".32" r=".75"><stop offset="0" class="kr-s-k-zluta-1"/><stop offset=".5" class="kr-s-k-zluta-2"/><stop offset="1" class="kr-s-k-zluta-3"/></radialGradient>
  </defs></svg>`;

  function pripravDefs() {
    if (typeof document === 'undefined' || document.getElementById('kresby-defs')) return;
    const vloz = () => { if (!document.getElementById('kresby-defs')) document.body.insertAdjacentHTML('afterbegin', DEFS); };
    if (document.body) vloz(); else document.addEventListener('DOMContentLoaded', vloz);
  }
  pripravDefs();

  /* Nádoba = zadní část (kapalina, zadní okraj), přední část (sklo, lesk, rysky) a vnitřek pro obsah. */
  function nadobaObj(zad, pred, vnitrek) {
    return { zad, pred, vnitrek, toString() { return zad + pred; } };
  }
  const barvaKap = (barva, pruhlednost) => (barva ? ` style="fill:${barva}${pruhlednost != null ? `;fill-opacity:${pruhlednost}` : ''}"` : (pruhlednost != null ? ` style="fill-opacity:${pruhlednost}"` : ''));

  /* ---- kádinka ----------------------------------------------------------
     x, y = levý horní roh (y je střed horního okraje), w, h = šířka a výška,
     hladina 0–1 (0 = prázdná), barva kapaliny (CSS barva), ryska = stupnice, vylevka = hubička */
  function kadinka(o) {
    const { x, y, w, h, hladina = 0.6, barva, pruhlednost, ryska = true, vylevka = true } = o;
    const ry = Math.max(3.5, w * 0.055), rc = Math.min(14, w * 0.11), t = 2.4;      // t = tloušťka skla
    const xl = x, xr = x + w, yb = y + h, cx = x + w / 2;
    const il = xl + t, ir = xr - t, ib = yb - t - 1;
    const ys = ib - Math.max(0, Math.min(1, hladina)) * (h - ry - t - 6);
    const telo = `M${z(xl)} ${z(y)}V${z(yb - rc)}Q${z(xl)} ${z(yb)} ${z(xl + rc)} ${z(yb)}H${z(xr - rc)}Q${z(xr)} ${z(yb)} ${z(xr)} ${z(yb - rc)}V${z(y)}`;
    let zad = `<ellipse class="kr-stin" cx="${z(cx)}" cy="${z(yb + 2)}" rx="${z(w * 0.54)}" ry="${z(Math.max(3, ry * 0.9))}"/>`;
    zad += `<path class="kr-sklo-zad" d="M${z(xl)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 1 ${z(xr)} ${z(y)}"/>`;
    if (hladina > 0) {
      const d = `M${z(il)} ${z(ys)}V${z(ib - rc)}Q${z(il)} ${z(ib)} ${z(il + rc)} ${z(ib)}H${z(ir - rc)}Q${z(ir)} ${z(ib)} ${z(ir)} ${z(ib - rc)}V${z(ys)}A${z((ir - il) / 2)} ${z(ry * 0.8)} 0 0 1 ${z(il)} ${z(ys)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/>`;
      zad += `<ellipse class="kr-hladina"${barva ? ` style="fill:${barva};stroke:${barva};fill-opacity:.35;stroke-opacity:.7"` : ''} cx="${z(cx)}" cy="${z(ys)}" rx="${z((ir - il) / 2)}" ry="${z(ry * 0.8)}"/>`;
    }
    let pred = `<path class="kr-sklo-vypln" d="${telo}Z"/><path class="kr-sklo" d="${telo}"/>`;
    pred += `<path class="kr-sklo" d="M${z(xl)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 0 ${z(xr)} ${z(y)}"/>`;
    if (vylevka) { const vx = Math.min(8, w * 0.06), vy = Math.min(7, ry * 1.2);      // hubička: malý zobáček vlevo nahoře
      pred += `<path class="kr-sklo" style="fill:var(--kr-sklo-vypln);fill-opacity:.3" d="M${z(xl + 0.5)} ${z(y + vy * 0.7)}q${z(-vx * 0.9)} ${z(-vy * 0.5)} ${z(-vx)} ${z(-vy * 1.5)}q${z(vx * 0.7)} ${z(vy * 0.5)} ${z(vx * 1.6)} ${z(vy * 0.55)}"/>`; }
    pred += `<path class="kr-lesk" d="M${z(xl + w * 0.085)} ${z(y + ry + 8)}q${z(-w * 0.012)} ${z(h * 0.3)} 0 ${z(h * 0.6)}q${z(w * 0.03)} 3 ${z(w * 0.055)} 0q${z(-w * 0.012)} ${z(-h * 0.3)} 0 ${z(-h * 0.6)}q${z(-w * 0.03)} -3 ${z(-w * 0.055)} 0Z"/>`;
    if (ryska) {
      let r = '';
      for (let i = 1; i <= 4; i++) { const yy = ib - (h - ry - t - 6) * i / 5; r += `M${z(xr - w * (i % 2 ? 0.2 : 0.28))} ${z(yy)}H${z(xr - w * 0.1)}`; }
      pred += `<path class="kr-ryska" d="${r}"/>`;
    }
    return nadobaObj(zad, pred, { x1: il + 3, x2: ir - 3, y1: ys, y2: ib - 2, cx, dno: ib });
  }

  /* ---- zkumavka: cx = osa, y = horní okraj ---------------------------------- */
  function zkumavka(o) {
    const { cx, y, w, h, hladina = 0.5, barva, pruhlednost } = o;
    const r = w / 2, t = 2, xl = cx - r, xr = cx + r, yb = y + h, ir = r - t;
    const ys = yb - t - ir - Math.max(0, Math.min(1, hladina)) * (h - r - 12) + ir * (hladina <= 0 ? 1 : 0);
    const telo = `M${z(xl)} ${z(y)}V${z(yb - r)}A${z(r)} ${z(r)} 0 0 0 ${z(xr)} ${z(yb - r)}V${z(y)}`;
    let zad = `<ellipse class="kr-sklo-zad" cx="${z(cx)}" cy="${z(y)}" rx="${z(r + 2.5)}" ry="${z(Math.max(2.5, r * 0.22))}"/>`;
    if (hladina > 0) {
      const d = `M${z(cx - ir)} ${z(ys)}V${z(yb - r)}A${z(ir)} ${z(ir)} 0 0 0 ${z(cx + ir)} ${z(yb - r)}V${z(ys)}A${z(ir)} ${z(Math.max(2, ir * 0.22))} 0 0 1 ${z(cx - ir)} ${z(ys)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/>`;
      zad += `<ellipse class="kr-hladina"${barva ? ` style="fill:${barva};stroke:${barva};fill-opacity:.35;stroke-opacity:.7"` : ''} cx="${z(cx)}" cy="${z(ys)}" rx="${z(ir)}" ry="${z(Math.max(2, ir * 0.22))}"/>`;
    }
    let pred = `<path class="kr-sklo-vypln" d="${telo}Z"/><path class="kr-sklo" d="${telo}"/>`;
    pred += `<path class="kr-sklo" d="M${z(xl - 2.5)} ${z(y)}A${z(r + 2.5)} ${z(Math.max(2.5, r * 0.22))} 0 0 0 ${z(xr + 2.5)} ${z(y)}"/>`;
    pred += `<path class="kr-lesk" d="M${z(xl + w * 0.2)} ${z(y + 10)}v${z(h - r - 22)}q${z(w * 0.07)} 4 ${z(w * 0.14)} 0v${z(-(h - r - 22))}q${z(-w * 0.07)} -3 ${z(-w * 0.14)} 0Z"/>`;
    return nadobaObj(zad, pred, { x1: cx - ir + 2, x2: cx + ir - 2, y1: ys, y2: yb - t - 2, cx, dno: yb - t });
  }

  /* ---- baňka s kulatým dnem: cx, cy = střed koule, r = poloměr, hrdlo nahoru -------- */
  function banka(o) {
    const { cx, cy, r, hrdloW = r * 0.55, hrdloH = r * 1.1, hladina = 0.5, barva, pruhlednost } = o;
    const nw = hrdloW / 2, yj = cy - Math.sqrt(r * r - nw * nw), yt = yj - hrdloH;
    const telo = `M${z(cx - nw)} ${z(yt)}V${z(yj)}A${z(r)} ${z(r)} 0 1 0 ${z(cx + nw)} ${z(yj)}V${z(yt)}`;
    const ir = r - 2.5;
    const yl = cy + ir - Math.max(0, Math.min(1, hladina)) * ir * 1.7;      // hladina měřená od dna koule
    const c = Math.sqrt(Math.max(0, ir * ir - (yl - cy) * (yl - cy)));
    let zad = `<ellipse class="kr-stin" cx="${z(cx)}" cy="${z(cy + r + 2)}" rx="${z(r * 0.7)}" ry="${z(Math.max(3, r * 0.08))}"/>`;
    if (hladina > 0) {
      const d = `M${z(cx - c)} ${z(yl)}A${z(ir)} ${z(ir)} 0 ${yl < cy ? 1 : 0} 0 ${z(cx + c)} ${z(yl)}A${z(c)} ${z(Math.max(2, c * 0.14))} 0 0 1 ${z(cx - c)} ${z(yl)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/>`;
      zad += `<ellipse class="kr-hladina"${barva ? ` style="fill:${barva};stroke:${barva};fill-opacity:.35;stroke-opacity:.7"` : ''} cx="${z(cx)}" cy="${z(yl)}" rx="${z(c)}" ry="${z(Math.max(2, c * 0.14))}"/>`;
    }
    let pred = `<path class="kr-sklo-vypln" d="${telo}Z"/><path class="kr-sklo" d="${telo}"/>`;
    pred += `<ellipse class="kr-sklo" cx="${z(cx)}" cy="${z(yt)}" rx="${z(nw + 2)}" ry="${z(Math.max(2.5, nw * 0.22))}"/>`;
    pred += `<path class="kr-lesk" d="M${z(cx - r * 0.72)} ${z(cy + r * 0.1)}A${z(r * 0.74)} ${z(r * 0.74)} 0 0 1 ${z(cx - r * 0.3)} ${z(cy - r * 0.66)}q${z(r * 0.06)} ${z(r * 0.05)} 0 ${z(r * 0.1)}A${z(r * 0.62)} ${z(r * 0.62)} 0 0 0 ${z(cx - r * 0.62)} ${z(cy + r * 0.1)}q${z(-r * 0.05)} ${z(r * 0.04)} ${z(-r * 0.1)} 0Z"/>`;
    return nadobaObj(zad, pred, { x1: cx - c + 3, x2: cx + c - 3, y1: yl, y2: cy + ir - 2, cx, hrdloY: yt, hrdloX1: cx - nw, hrdloX2: cx + nw });
  }

  /* ---- nálevka s filtračním papírem: cx = osa, y = horní okraj, w = šířka, h = výška kužele,
          stopka = délka stopky; papir = kreslit filtr; plneni 0–1 = kolik kapaliny je ve filtru --- */
  function nalevka(o) {
    const { cx, y, w, h, stopka = h * 0.45, stopkaW = Math.max(8, w * 0.07), papir = true, plneni = 0, barva, pruhlednost } = o;
    const ry = Math.max(3.5, w * 0.06), sw = stopkaW / 2, yk = y + h;
    const kuzel = `M${z(cx - w / 2)} ${z(y)}L${z(cx - sw)} ${z(yk)}V${z(yk + stopka)}l${z(stopkaW)} ${z(-stopkaW * 0.6)}V${z(yk)}L${z(cx + w / 2)} ${z(y)}`;
    let zad = `<path class="kr-sklo-zad" d="M${z(cx - w / 2)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 1 ${z(cx + w / 2)} ${z(y)}"/>`;
    const pw = w * 0.86, py = y + 5, ph = h * 0.86;      // filtrační papír: o něco menší kužel
    if (papir) zad += `<path class="kr-papir" d="M${z(cx - pw / 2)} ${z(py)}L${z(cx)} ${z(py + ph)}L${z(cx + pw / 2)} ${z(py)}A${z(pw / 2)} ${z(ry * 0.8)} 0 0 0 ${z(cx - pw / 2)} ${z(py)}Z"/><path class="kr-ryska" style="stroke:#b9ad8d" d="M${z(cx - pw * 0.12)} ${z(py + ry * 0.7)}L${z(cx)} ${z(py + ph)}"/>`;
    if (plneni > 0) {
      const f = Math.max(0, Math.min(1, plneni)), hw = pw / 2 * (0.2 + 0.72 * f), yy = py + ph - ph * (0.2 + 0.72 * f);
      const d = `M${z(cx - hw)} ${z(yy)}L${z(cx)} ${z(py + ph - 3)}L${z(cx + hw)} ${z(yy)}A${z(hw)} ${z(Math.max(1.5, ry * 0.7 * f))} 0 0 1 ${z(cx - hw)} ${z(yy)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><ellipse class="kr-hladina" cx="${z(cx)}" cy="${z(yy)}" rx="${z(hw)}" ry="${z(Math.max(1.5, ry * 0.7 * f))}"/>`;
    }
    let pred = `<path class="kr-sklo-vypln" d="${kuzel}Z"/><path class="kr-sklo" d="${kuzel}"/>`;
    pred += `<path class="kr-sklo" d="M${z(cx - w / 2)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 0 ${z(cx + w / 2)} ${z(y)}"/>`;
    pred += `<path class="kr-lesk" d="M${z(cx - w * 0.36)} ${z(y + ry + 6)}L${z(cx - w * 0.12)} ${z(y + h * 0.72)}l${z(w * 0.035)} -2L${z(cx - w * 0.3)} ${z(y + ry + 5)}Z"/>`;
    return nadobaObj(zad, pred, { cx, vytok: yk + stopka, hrot: py + ph, x1: cx - pw / 2, x2: cx + pw / 2, y1: py });
  }

  /* ---- odpařovací miska: cx, y = horní okraj, w, h ------------------------------ */
  function miska(o) {
    const { cx, y, w, h, hladina = 0.6, barva, pruhlednost } = o;
    const ry = Math.max(4, w * 0.05);
    const telo = `M${z(cx - w / 2)} ${z(y)}C${z(cx - w * 0.42)} ${z(y + h * 1.25)} ${z(cx + w * 0.42)} ${z(y + h * 1.25)} ${z(cx + w / 2)} ${z(y)}`;
    let zad = `<ellipse class="kr-stin" cx="${z(cx)}" cy="${z(y + h + 1)}" rx="${z(w * 0.3)}" ry="${z(Math.max(3, ry * 0.7))}"/>`;
    zad += `<path class="kr-sklo-zad" d="M${z(cx - w / 2)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 1 ${z(cx + w / 2)} ${z(y)}"/>`;
    if (hladina > 0) {
      const f = Math.max(0.05, Math.min(1, hladina)), yy = y + h * 0.9 * (1 - f) + 4, hw = w / 2 * (0.5 + 0.44 * f);
      const d = `M${z(cx - hw)} ${z(yy)}C${z(cx - hw * 0.8)} ${z(y + h * 1.02)} ${z(cx + hw * 0.8)} ${z(y + h * 1.02)} ${z(cx + hw)} ${z(yy)}A${z(hw)} ${z(ry * 0.7)} 0 0 1 ${z(cx - hw)} ${z(yy)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/><ellipse class="kr-hladina" cx="${z(cx)}" cy="${z(yy)}" rx="${z(hw)}" ry="${z(ry * 0.7)}"/>`;
    }
    const pred = `<path class="kr-sklo-vypln" d="${telo}Z"/><path class="kr-sklo" d="${telo}"/><path class="kr-sklo" d="M${z(cx - w / 2)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 0 ${z(cx + w / 2)} ${z(y)}"/>`
      + `<path class="kr-lesk" d="M${z(cx - w * 0.4)} ${z(y + ry + 4)}q${z(w * 0.03)} ${z(h * 0.45)} ${z(w * 0.14)} ${z(h * 0.62)}l${z(w * 0.03)} -3q${z(-w * 0.09)} ${z(-h * 0.2)} ${z(-w * 0.12)} ${z(-h * 0.6)}Z"/>`;
    return nadobaObj(zad, pred, { cx, x1: cx - w * 0.3, x2: cx + w * 0.3, y1: y + 6, y2: y + h * 0.88, dno: y + h * 0.92 });
  }

  /* ---- skleněná nádrž (pohled zepředu): x, y, w, h, hladina 0–1 ------------------- */
  function nadrz(o) {
    const { x, y, w, h, hladina = 0.8, barva, pruhlednost, stin = true } = o;
    const t = 5, il = x + t, ir = x + w - t, ib = y + h - t, ys = ib - Math.max(0, Math.min(1, hladina)) * (h - t - 8);
    let zad = stin ? `<rect class="kr-stin" x="${z(x - 4)}" y="${z(y + h)}" width="${z(w + 8)}" height="5" rx="2.5"/>` : '';
    if (hladina > 0) {
      zad += `<rect class="kr-kapalina"${barvaKap(barva, pruhlednost)} x="${z(il)}" y="${z(ys)}" width="${z(ir - il)}" height="${z(ib - ys)}"/><rect class="kr-hloubka" x="${z(il)}" y="${z(ys)}" width="${z(ir - il)}" height="${z(ib - ys)}"/>`;
      zad += `<path class="kr-hladina" style="fill:none;stroke-width:2.5" d="M${z(il)} ${z(ys)}H${z(ir)}"/>`;
      zad += `<path class="kr-lesk" style="opacity:.3" d="M${z(il + (ir - il) * 0.08)} ${z(ys + 6)}h${z((ir - il) * 0.2)}l-4 4h${z(-(ir - il) * 0.2)}Z"/>`;
    }
    const sklo = `M${z(x)} ${z(y)}V${z(y + h)}H${z(x + w)}V${z(y)}h${-t}V${z(ib)}H${z(il)}V${z(y)}Z`;
    const pred = `<path class="kr-sklo-vypln" style="fill:var(--kr-sklo-vypln);fill-opacity:.5" d="${sklo}"/><path class="kr-sklo" style="stroke-width:1.6" d="${sklo}"/>`
      + `<path class="kr-lesk" style="opacity:.5" d="M${z(x + 1.4)} ${z(y + 8)}v${z(h * 0.5)}h1.6v${z(-h * 0.5)}Z"/>`;
    return nadobaObj(zad, pred, { x1: il, x2: ir, y1: ys, y2: ib, cx: x + w / 2, dno: ib });
  }

  /* ---- odměrný válec: x, y = levý horní roh trubice, w, h; hodnota z rozsahu 0–max určuje hladinu,
          krok = vzdálenost očíslovaných dílků. Vrací i funkci yHodnoty(v) pro vlastní značky. ----------- */
  function odmernyValec(o) {
    const { x, y, w, h, hodnota = 50, max = 100, krok = 20, barva, pruhlednost, cisla = true } = o;
    const ry = Math.max(3, w * 0.09), cx = x + w / 2, yb = y + h, t = 2.2, il = x + t, ir = x + w - t;
    const y0 = yb - 8, y1 = y + 18, yy = v => y0 - v / max * (y0 - y1);
    const ys = yy(Math.max(0, Math.min(max, hodnota)));
    let zad = `<ellipse class="kr-stin" cx="${z(cx)}" cy="${z(yb + 13)}" rx="${z(w * 0.95)}" ry="4"/>`;
    zad += `<path d="M${z(cx - w * 0.85)} ${z(yb + 11)}h${z(w * 1.7)}l${z(-w * 0.22)} -11h${z(-w * 1.26)}Z" fill="var(--kr-sklo-vypln)" fill-opacity=".55" stroke="var(--kr-sklo)" stroke-width="2" stroke-linejoin="round"/>`;
    zad += `<path class="kr-sklo-zad" d="M${z(x)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 1 ${z(x + w)} ${z(y)}"/>`;
    if (hodnota > 0) {
      const d = `M${z(il)} ${z(ys)}V${z(yb - t)}H${z(ir)}V${z(ys)}A${z((ir - il) / 2)} ${z(ry * 0.7)} 0 0 1 ${z(il)} ${z(ys)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/>`;
      zad += `<ellipse class="kr-hladina"${barva ? ` style="fill:${barva};stroke:${barva};fill-opacity:.35;stroke-opacity:.7"` : ''} cx="${z(cx)}" cy="${z(ys)}" rx="${z((ir - il) / 2)}" ry="${z(ry * 0.7)}"/>`;
    }
    const telo = `M${z(x)} ${z(y)}V${z(yb)}H${z(x + w)}V${z(y)}`;
    let pred = `<path class="kr-sklo-vypln" d="${telo}Z"/><path class="kr-sklo" d="${telo}"/><path class="kr-sklo" d="M${z(x)} ${z(y)}A${z(w / 2)} ${z(ry)} 0 0 0 ${z(x + w)} ${z(y)}"/>`;
    pred += `<path class="kr-lesk" d="M${z(x + w * 0.16)} ${z(y + ry + 6)}v${z(h * 0.7)}h${z(w * 0.09)}v${z(-h * 0.7)}Z"/>`;
    let d = '', c = '';
    for (let v = 0; v <= max + 1e-9; v += krok / 2) {
      const cely = Math.abs(v / krok - Math.round(v / krok)) < 1e-9;
      d += `M${z(x)} ${z(yy(v))}h${z(cely ? w * 0.42 : w * 0.24)}`;
      if (cely && cisla) c += `<text class="kr-text-maly" style="text-anchor:end" x="${z(x - 6)}" y="${z(yy(v) + 4)}">${Math.round(v * 100) / 100}</text>`;
    }
    pred += `<path class="kr-ryska" style="stroke:var(--kr-obrys);opacity:.8" d="${d}"/>${c}`;
    const n = nadobaObj(zad, pred, { x1: il + 2, x2: ir - 2, y1: ys, y2: yb - t - 2, cx, dno: yb - t });
    n.yHodnoty = yy;
    return n;
  }

  /* ---- hrnec v řezu (silná kovová stěna, uvnitř je vidět voda): x, y = levý horní roh, w, h;
          rukojet = délka držadla vpravo (0 = bez) ------------------------------------------------ */
  function hrnec(o) {
    const { x, y, w, h, hladina = 0.75, barva, pruhlednost, rukojet = 0, stena = 7 } = o;
    const il = x + stena, ir = x + w - stena, ib = y + h - stena, rc = 10, ys = ib - Math.max(0, Math.min(1, hladina)) * (h - stena - 10);
    let zad = '';
    if (hladina > 0) {
      const d = `M${z(il)} ${z(ys)}V${z(ib - rc)}Q${z(il)} ${z(ib)} ${z(il + rc)} ${z(ib)}H${z(ir - rc)}Q${z(ir)} ${z(ib)} ${z(ir)} ${z(ib - rc)}V${z(ys)}Z`;
      zad += `<path class="kr-kapalina"${barvaKap(barva, pruhlednost)} d="${d}"/><path class="kr-hloubka" d="${d}"/><path class="kr-hladina" style="fill:none;stroke-width:2.5" d="M${z(il)} ${z(ys)}H${z(ir)}"/>`;
    }
    const s2 = stena / 2, u = `M${z(x + s2)} ${z(y)}V${z(y + h - s2 - rc)}Q${z(x + s2)} ${z(y + h - s2)} ${z(x + s2 + rc)} ${z(y + h - s2)}H${z(x + w - s2 - rc)}Q${z(x + w - s2)} ${z(y + h - s2)} ${z(x + w - s2)} ${z(y + h - s2 - rc)}V${z(y)}`;
    let pred = `<path d="${u}" fill="none" stroke="var(--kr-kov-tmavy)" stroke-width="${z(stena + 2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${u}" fill="none" stroke="var(--kr-kov)" stroke-width="${z(stena - 1)}" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${u}" fill="none" stroke="var(--kr-kov-svetly)" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" transform="translate(-1.2 0)"/>`;
    if (rukojet > 0) {
      const yr = y + h * 0.2, xr = x + w;
      pred += `<rect x="${z(xr)}" y="${z(yr - 4)}" width="${z(rukojet * 0.3)}" height="8" fill="var(--kr-kov)" stroke="var(--kr-kov-tmavy)" stroke-width="1.2"/>`
        + `<rect x="${z(xr + rukojet * 0.28)}" y="${z(yr - 6.5)}" width="${z(rukojet * 0.72)}" height="13" rx="6.5" fill="#2c333c" stroke="#161b22" stroke-width="1.2"/><rect class="kr-plocha-lesk" x="${z(xr + rukojet * 0.28)}" y="${z(yr - 6.5)}" width="${z(rukojet * 0.72)}" height="13" rx="6.5"/>`;
    }
    return nadobaObj(zad, pred, { x1: il + 3, x2: ir - 3, y1: ys, y2: ib - 3, cx: x + w / 2, dno: ib });
  }

  /* ---- malá tělesa ------------------------------------------------------------------ */
  /* koule s leskem (částice, kulička, atom) */
  const koule = (x, y, r, barva = 'var(--kr-modra)', extra = '') =>
    `<g${extra ? ' ' + extra : ''}><circle cx="${z(x)}" cy="${z(y)}" r="${z(r)}" fill="${barva}"/><circle class="kr-koule-lesk" cx="${z(x)}" cy="${z(y)}" r="${z(r)}"/></g>`;
  /* jádro atomu: shluk protonů (červené) a neutronů (šedé) rozmístěných po spirále, vnitřní překrývají vnější */
  function jadro(cx, cy, r, pocet = 26) {
    const rk = r / Math.sqrt(pocet) * 1.2, body = [];
    for (let i = 0; i < pocet; i++) { const a = i * 2.39996, d = (r - rk * 0.75) * Math.sqrt((i + 0.5) / pocet); body.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, i]); }
    return body.reverse().map(([x, y, i]) => koule(x, y, rk, i % 2 ? 'var(--kr-cervena)' : 'var(--kr-kov)')).join('');
  }
  /* zrnko písku nebo pevné látky: nepravidelný oblázek, natočení podle polohy */
  function zrnko(x, y, s = 6, barva = 'var(--kr-pisek)') {
    const u = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, a = Math.round(u * 60);
    return `<g transform="translate(${z(x)} ${z(y)}) rotate(${a})"><path d="M${z(-s / 2)} ${z(-s * 0.2)}q${z(s * 0.1)} ${z(-s * 0.3)} ${z(s * 0.45)} ${z(-s * 0.25)}q${z(s * 0.5)} ${z(s * 0.05)} ${z(s * 0.55)} ${z(s * 0.35)}q${z(-s * 0.05)} ${z(s * 0.4)} ${z(-s * 0.5)} ${z(s * 0.4)}q${z(-s * 0.5)} 0 ${z(-s * 0.5)} ${z(-s * 0.5)}Z" fill="${barva}" stroke="#00000033" stroke-width=".6"/></g>`;
  }
  /* krystal: broušený kosočtverec se světlou a tmavou ploškou */
  function krystal(x, y, r, barva = 'var(--kr-voda-hladina)') {
    if (r <= 0.3) return '';
    return `<g><path d="M${z(x)} ${z(y - r)}L${z(x + r * 0.78)} ${z(y)}L${z(x)} ${z(y + r)}L${z(x - r * 0.78)} ${z(y)}Z" fill="${barva}" stroke="var(--kr-sklo)" stroke-width="1" stroke-linejoin="round"/>`
      + `<path d="M${z(x)} ${z(y - r)}L${z(x + r * 0.78)} ${z(y)}L${z(x)} ${z(y + r * 0.1)}Z" fill="#fff" opacity=".55"/><path d="M${z(x)} ${z(y + r)}L${z(x - r * 0.78)} ${z(y)}L${z(x)} ${z(y + r * 0.1)}Z" fill="#001a33" opacity=".16"/></g>`;
  }

  /* ---- zdroje tepla ------------------------------------------------------------------ */
  /* plamen: cx, y = spodek, h = výška */
  function plamen(o) {
    const { cx, y, h = 40 } = o, w = h * 0.5;
    return `<path class="kr-plamen" d="M${z(cx)} ${z(y - h)}C${z(cx + w * 0.2)} ${z(y - h * 0.62)} ${z(cx + w)} ${z(y - h * 0.45)} ${z(cx + w * 0.62)} ${z(y - h * 0.1)}Q${z(cx + w * 0.3)} ${z(y + 1)} ${z(cx)} ${z(y)}Q${z(cx - w * 0.3)} ${z(y + 1)} ${z(cx - w * 0.62)} ${z(y - h * 0.1)}C${z(cx - w)} ${z(y - h * 0.45)} ${z(cx - w * 0.2)} ${z(y - h * 0.62)} ${z(cx)} ${z(y - h)}Z"/>`
      + `<path class="kr-plamen-jadro" d="M${z(cx)} ${z(y - h * 0.52)}C${z(cx + w * 0.34)} ${z(y - h * 0.3)} ${z(cx + w * 0.3)} ${z(y - h * 0.06)} ${z(cx)} ${z(y - h * 0.04)}C${z(cx - w * 0.3)} ${z(y - h * 0.06)} ${z(cx - w * 0.34)} ${z(y - h * 0.3)} ${z(cx)} ${z(y - h * 0.52)}Z"/>`;
  }
  /* varná deska: cx, y = horní plocha, w; zhava = rozžhavená plotna */
  function varic(o) {
    const { cx, y, w, zhava = true } = o, h = 22;
    return `<ellipse class="kr-stin" cx="${z(cx)}" cy="${z(y + h + 4)}" rx="${z(w * 0.56)}" ry="4"/>`
      + `<rect x="${z(cx - w / 2)}" y="${z(y + 5)}" width="${z(w)}" height="${z(h - 5)}" rx="5" fill="url(#kr-g-kov)" stroke="var(--kr-kov-tmavy)" stroke-width="1.4"/>`
      + `<rect x="${z(cx - w * 0.42)}" y="${z(y)}" width="${z(w * 0.84)}" height="7" rx="3.5" class="${zhava ? 'kr-zhavy' : 'kr-kov-tmavy'}"/>`
      + `<circle cx="${z(cx + w * 0.36)}" cy="${z(y + 14)}" r="3.2" fill="var(--kr-kov-tmavy)"/><circle cx="${z(cx + w * 0.36)}" cy="${z(y + 14)}" r="1.2" fill="${zhava ? 'var(--kr-zar)' : 'var(--kr-kov-svetly)'}"/>`
      + `<path d="M${z(cx - w * 0.38)} ${z(y + h)}v4M${z(cx + w * 0.38)} ${z(y + h)}v4" stroke="var(--kr-kov-tmavy)" stroke-width="5" stroke-linecap="round"/>`;
  }
  /* slunce: cx, cy, r */
  function slunce(o) {
    const { cx, cy, r, paprsky = 10 } = o;
    let p = '';
    for (let i = 0; i < paprsky; i++) { const a = Math.PI * 2 * i / paprsky, c = Math.cos(a), s = Math.sin(a); p += `M${z(cx + c * r * 1.28)} ${z(cy + s * r * 1.28)}L${z(cx + c * r * (i % 2 ? 1.62 : 1.85))} ${z(cy + s * r * (i % 2 ? 1.62 : 1.85))}`; }
    return `<path class="kr-paprsek" d="${p}"/><circle class="kr-slunce" cx="${z(cx)}" cy="${z(cy)}" r="${z(r)}"/>`;
  }

  /* ---- podkovový magnet: cx, y = horní okraj, w = rozteč ramen, h = výška;
          dolu = póly míří dolů (oblouk je nahoře), jinak póly nahoru --------------------------- */
  function magnet(o) {
    const { cx, y, w = 80, h = 100, s = 24, dolu = false } = o, xl = cx - w / 2, xr = cx + w / 2, r = w / 2;
    const yp = dolu ? y + h : y;                       // konec ramen (póly)
    const yo = dolu ? y + r : y + h - r;               // kde ramena přecházejí v oblouk
    const u = `M${z(xl)} ${z(yp)}V${z(yo)}A${z(r)} ${z(r)} 0 0 ${dolu ? 1 : 0} ${z(xr)} ${z(yo)}V${z(yp)}`;
    const dp = (dolu ? -1 : 1) * h * 0.26, yt = dolu ? yp - h * 0.07 : yp + h * 0.19;
    return `<path d="${u}" fill="none" stroke="var(--kr-cervena)" stroke-width="${s}" stroke-linejoin="round"/>`
      + `<path d="M${z(xl)} ${z(yp)}v${z(dp)}M${z(xr)} ${z(yp)}v${z(dp)}" stroke="var(--kr-kov-svetly)" stroke-width="${s}"/>`
      + `<path d="${u}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="${z(s * 0.22)}" transform="translate(${z(-s * 0.22)} 0)"/>`
      + `<path d="M${z(xl - s / 2)} ${z(yp)}h${s}M${z(xr - s / 2)} ${z(yp)}h${s}" stroke="var(--kr-kov-tmavy)" stroke-width="1.4"/>`
      + `<text class="kr-text" x="${z(xl)}" y="${z(yt)}" style="fill:#b3261e;font-size:${z(s * 0.62)}px">N</text><text class="kr-text" x="${z(xr)}" y="${z(yt)}" style="fill:#1d4f9e;font-size:${z(s * 0.62)}px">S</text>`;
  }

  /* ---- teploměr: x = osa, y = horní konec, h = délka trubice, min/max/hodnota ve °C ---------- */
  function teplomer(o) {
    const { x, y, h, min = -10, max = 50, hodnota = 20, w = 14, stupnice = true, krok = 10 } = o;
    const rb = w * 0.95, yb = y + h, yKulicka = yb + rb * 0.55, y0 = yb - 6, y1 = y + 10;
    const yH = y0 - (Math.max(min, Math.min(max, hodnota)) - min) / (max - min) * (y0 - y1);
    let s = `<path d="M${z(x - w / 2)} ${z(y + w / 2)}a${z(w / 2)} ${z(w / 2)} 0 0 1 ${z(w)} 0V${z(yb - 2)}a${z(rb)} ${z(rb)} 0 1 1 ${z(-w)} 0Z" fill="var(--kr-sklo-vypln)" fill-opacity=".35" stroke="var(--kr-sklo)" stroke-width="2"/>`;
    s += `<circle class="kr-rtut" cx="${z(x)}" cy="${z(yKulicka)}" r="${z(rb - 3.5)}"/><rect class="kr-rtut" x="${z(x - w * 0.19)}" y="${z(yH)}" width="${z(w * 0.38)}" height="${z(yKulicka - yH)}" rx="${z(w * 0.19)}"/>`;
    s += `<circle class="kr-koule-lesk" cx="${z(x)}" cy="${z(yKulicka)}" r="${z(rb - 3.5)}"/><path class="kr-lesk" d="M${z(x - w * 0.34)} ${z(y + w * 0.6)}v${z(h - w)}h${z(w * 0.12)}v${z(-(h - w))}Z"/>`;
    if (stupnice) {
      let d = '', t = '';
      for (let v = Math.ceil(min / krok) * krok; v <= max; v += krok) { const yy = y0 - (v - min) / (max - min) * (y0 - y1); d += `M${z(x + w / 2 + 3)} ${z(yy)}h9`; t += `<text class="kr-text-maly" style="text-anchor:start" x="${z(x + w / 2 + 16)}" y="${z(yy + 4)}">${String(v).replace('-', '−')}</text>`; }
      for (let v = Math.ceil(min / (krok / 2)) * (krok / 2); v <= max; v += krok) if (v % krok) { const yy = y0 - (v - min) / (max - min) * (y0 - y1); d += `M${z(x + w / 2 + 3)} ${z(yy)}h5`; }
      s += `<path class="kr-obrys kr-tenka" d="${d}"/>${t}`;
    }
    return s;
  }

  /* ---- hranol / bedna (těleso v úlohách o silách): x, y, w, h ------------------------------ */
  function teleso(o) {
    const { x, y, w, h, barva = 'var(--kr-modra)', r = Math.min(8, w * 0.12, h * 0.12), stin = true } = o;
    return (stin ? `<ellipse class="kr-stin" cx="${z(x + w / 2)}" cy="${z(y + h + 2)}" rx="${z(w * 0.52)}" ry="3.5"/>` : '')
      + `<rect x="${z(x)}" y="${z(y)}" width="${z(w)}" height="${z(h)}" rx="${z(r)}" fill="${barva}"/><rect class="kr-plocha-lesk" x="${z(x)}" y="${z(y)}" width="${z(w)}" height="${z(h)}" rx="${z(r)}"/>`
      + `<rect x="${z(x)}" y="${z(y)}" width="${z(w)}" height="${z(h)}" rx="${z(r)}" fill="none" stroke="#00000040" stroke-width="1.2"/>`;
  }
  /* dřevěná bedna s prkny */
  function bedna(o) {
    const { x, y, w, h, stin = true } = o;
    let s = stin ? `<ellipse class="kr-stin" cx="${z(x + w / 2)}" cy="${z(y + h + 2)}" rx="${z(w * 0.54)}" ry="3.5"/>` : '';
    s += `<rect class="kr-drevo" x="${z(x)}" y="${z(y)}" width="${z(w)}" height="${z(h)}" rx="3"/><rect class="kr-plocha-lesk" x="${z(x)}" y="${z(y)}" width="${z(w)}" height="${z(h)}" rx="3"/>`;
    s += `<path class="kr-leta" d="M${z(x + 3)} ${z(y + h / 3)}H${z(x + w - 3)}M${z(x + 3)} ${z(y + h * 2 / 3)}H${z(x + w - 3)}"/>`;
    s += `<path d="M${z(x + w * 0.14)} ${z(y)}V${z(y + h)}M${z(x + w * 0.86)} ${z(y)}V${z(y + h)}" stroke="var(--kr-drevo-tmave)" stroke-width="${z(Math.max(3, w * 0.07))}" opacity=".55"/>`;
    return s;
  }
  /* závaží s háčkem: cx, y = horní okraj těla, w, h */
  function zavazi(o) {
    const { cx, y, w = 34, h = 40, popis = '' } = o;
    return `<path d="M${z(cx - 5)} ${z(y)}v-5a5 5 0 0 1 10 0v5" fill="none" stroke="var(--kr-kov-tmavy)" stroke-width="2.4"/>`
      + `<path d="M${z(cx - w * 0.36)} ${z(y)}h${z(w * 0.72)}l${z(w * 0.14)} ${z(h)}h${z(-w)}Z" fill="url(#kr-g-kov)" stroke="var(--kr-kov-tmavy)" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<path class="kr-valec" d="M${z(cx - w * 0.36)} ${z(y)}h${z(w * 0.72)}l${z(w * 0.14)} ${z(h)}h${z(-w)}Z"/>`
      + (popis ? `<text class="kr-text" x="${z(cx)}" y="${z(y + h * 0.64)}" style="font-size:${z(Math.min(13, h * 0.34))}px;fill:#1c232c">${popis}</text>` : '');
  }
  /* vozík: x, y = levý horní roh korby, w, h */
  function vozik(o) {
    const { x, y, w = 70, h = 30, barva = 'var(--kr-modra)' } = o, rk = Math.max(6, h * 0.3);
    const kolo = cx => `<circle cx="${z(cx)}" cy="${z(y + h + rk * 0.5)}" r="${z(rk)}" fill="var(--kr-kov-tmavy)"/><circle cx="${z(cx)}" cy="${z(y + h + rk * 0.5)}" r="${z(rk * 0.42)}" fill="var(--kr-kov-svetly)"/>`;
    return `<ellipse class="kr-stin" cx="${z(x + w / 2)}" cy="${z(y + h + rk * 1.5 + 1)}" rx="${z(w * 0.55)}" ry="3"/>`
      + teleso({ x, y, w, h, barva, r: Math.min(6, h * 0.2), stin: false }) + kolo(x + w * 0.22) + kolo(x + w * 0.78);
  }

  /* ---- šipka (síla, směr): hrot je trojúhelník ve směru šipky -------------------------------- */
  function sipka(x1, y1, x2, y2, barva = 'var(--accent)', sirka = 3.2) {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, hl = Math.min(d * 0.6, sirka * 3.6), hw = sirka * 1.9;
    const bx = x2 - ux * hl, by = y2 - uy * hl;
    return `<path class="kr-sipka" stroke="${barva}" stroke-width="${sirka}" d="M${z(x1)} ${z(y1)}L${z(bx)} ${z(by)}"/>`
      + `<path class="kr-sipka-hrot" fill="${barva}" d="M${z(x2)} ${z(y2)}L${z(bx - uy * hw)} ${z(by + ux * hw)}L${z(bx + uy * hw)} ${z(by - ux * hw)}Z"/>`;
  }

  /* ---- laboratorní stojan: x = osa tyče, y1 = vrch tyče, y2 = podstavec (jeho horní plocha), w = šířka podstavce -- */
  function stojan(o) {
    const { x, y1, y2, w = 110, posun = 0.25 } = o;       // posun: kde na podstavci tyč stojí (0 = vlevo, 1 = vpravo)
    const xl = x - w * posun;
    return `<ellipse class="kr-stin" cx="${z(xl + w / 2)}" cy="${z(y2 + 12)}" rx="${z(w * 0.55)}" ry="4"/>`
      + `<rect x="${z(xl)}" y="${z(y2)}" width="${z(w)}" height="10" rx="3" fill="url(#kr-g-kov)" stroke="var(--kr-kov-tmavy)" stroke-width="1.3"/>`
      + `<rect x="${z(x - 3)}" y="${z(y1)}" width="6" height="${z(y2 - y1)}" rx="3" fill="var(--kr-kov)"/><rect class="kr-valec" x="${z(x - 3)}" y="${z(y1)}" width="6" height="${z(y2 - y1)}" rx="3"/>`;
  }
  /* držák s kruhem na stojanu: x = osa tyče, cx = střed kruhu, y = výška, r = poloměr kruhu */
  function drzak(o) {
    const { x, cx, y, r = 30 } = o, smer = cx > x ? 1 : -1;
    return `<rect x="${z(x - 8)}" y="${z(y - 7)}" width="16" height="14" rx="3" fill="var(--kr-kov-tmavy)"/>`
      + `<path d="M${z(x + smer * 8)} ${z(y)}H${z(cx - smer * r)}" stroke="var(--kr-kov)" stroke-width="4" stroke-linecap="round"/>`
      + `<ellipse cx="${z(cx)}" cy="${z(y)}" rx="${z(r)}" ry="${z(Math.max(3, r * 0.16))}" fill="none" stroke="var(--kr-kov)" stroke-width="3.5"/>`;
  }
  /* bublina plynu (pěna): průhledná koule s odleskem */
  const bublina = (x, y, r, extra = '') => `<g${extra ? ' ' + extra : ''}><circle cx="${z(x)}" cy="${z(y)}" r="${z(r)}" fill="var(--kr-sklo-vypln)" fill-opacity=".22" stroke="var(--kr-sklo)" stroke-width="1.6"/>`
    + `<path d="M${z(x - r * 0.62)} ${z(y - r * 0.1)}A${z(r * 0.64)} ${z(r * 0.64)} 0 0 1 ${z(x - r * 0.1)} ${z(y - r * 0.62)}" fill="none" stroke="var(--kr-lesk)" stroke-width="${z(Math.max(1.2, r * 0.13))}" stroke-linecap="round" opacity=".7"/></g>`;
  /* obláček páry: vlnovka stoupající z bodu x, y */
  const para = (x, y, h = 60, extra = '') => `<path${extra ? ' ' + extra : ''} d="M${z(x)} ${z(y)}q${z(-h * 0.22)} ${z(-h * 0.25)} 0 ${z(-h * 0.5)}t0 ${z(-h * 0.5)}" fill="none" stroke="var(--kr-obrys-slaby)" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;

  /* skleněná trubice podél cesty d (dutá: uvnitř je vidět pozadí scény) */
  const trubice = (d, w = 10, pozadi = 'var(--bg-deep)') => `<path d="${d}" fill="none" stroke="var(--kr-sklo)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${pozadi}" stroke-width="${z(w - 3.6)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="var(--kr-sklo-vypln)" stroke-opacity=".35" stroke-width="${z(w - 3.6)}" stroke-linecap="round" stroke-linejoin="round"/>`;

  /* podložka / stůl: vodorovná deska se stínem */
  const stul = (x1, x2, y, tl = 6) => `<rect x="${z(x1)}" y="${z(y)}" width="${z(x2 - x1)}" height="${tl}" rx="${tl / 2}" fill="var(--kr-obrys-slaby)" opacity=".55"/>`;

  return { kadinka, zkumavka, banka, nalevka, miska, nadrz, odmernyValec, hrnec, koule, jadro, zrnko, krystal, plamen, varic, slunce, magnet, teplomer, teleso, bedna, zavazi, vozik, sipka, stul, stojan, drzak, bublina, para, trubice, pripravDefs };
})();
