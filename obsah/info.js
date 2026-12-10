/* info.js – společné chování informačních stránek (9. 12. 2026): navigace mezi nimi
   a odkazy na stránky webu, které uvnitř rozcestníku otevírá rozcestník (zůstane menu i adresa). */
(function () {
  'use strict';
  const STRANKY = [['o_projektu.html', 'O Metodusu'], ['napoveda.html', 'Nápověda'], ['soukromi.html', 'Soukromí'], ['licence.html', 'Licence a zdroje']];
  const tady = location.pathname.split('/').pop();
  const vRamu = window.self !== window.top;
  const nav = document.querySelector('.i-nav');
  if (nav) {
    nav.setAttribute('aria-label', 'Informace o webu');
    STRANKY.forEach(([soubor, nazev]) => {
      const a = document.createElement('a');
      a.href = soubor;
      a.textContent = nazev;
      if (soubor === tady) a.setAttribute('aria-current', 'page');
      nav.append(a);
    });
  }
  // odkazy na stránky v obsah/ (bez protokolu a kotvy): v rozcestníku je otevře rozcestník
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || !vRamu || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const h = a.getAttribute('href');
    if (/^[a-z]+:|^#|^\.\.\//i.test(h) || a.target === '_blank') return;
    e.preventDefault();
    window.parent.postMessage({ otevri: 'obsah/' + h }, location.protocol === 'file:' ? '*' : location.origin);
  });
  // počty z katalogu, ať text nestárne
  document.querySelectorAll('[data-pocet]').forEach(e => {
    if (typeof KATALOG_SEKCE === 'undefined') return;
    const vse = KATALOG_SEKCE.flatMap(s => s.polozky);
    if (e.dataset.pocet === 'lekce') e.textContent = vse.length;
    if (e.dataset.pocet === 'predmety') e.textContent = KATALOG_PREDMETY.length;
  });
})();
