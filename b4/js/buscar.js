/* Lara Casa · propuesta b2 (Pasarela, tienda completa): panel de búsqueda. Se pide recién al primer uso de BUSCAR (puntero encima, foco o toque; b1.js) y no suma al peso de las páginas.
   Resultados en vivo sobre las 24 piezas de TAW_DATOS (la tienda real [OBSERVADO 2026-10-23] no sugiere mientras se escribe: esto es una mejora nuestra).
   Criterio (window.TAW_BUSCA.buscar, lo usa también la colección con ?q=): sin mayúsculas ni tildes; cada palabra tiene que aparecer en el nombre
   (sin "NEW "), la colección o el color que sale del nombre; primero los que el nombre empieza con lo escrito. Combobox con flechas, Enter y Esc. */
(function () {
  'use strict';
  var A = window.TAW_D3, D = window.TAW_DATOS;
  if (!D || window.TAW_BUSCA) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var norm = function (s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };

  /* ---------- Criterio ---------- */
  var H = D.productos.map(function (p) {
    var n = p.nombre, c = (norm(n).toUpperCase().match(/\b(NEGRO|OFF WHITE|BLANCO|CHOCOLATE|CHOCO|MARRON|CAMEL|ARENA|GRIS|ROJO|VACA|LEOPARDO|PRINT)\b/) || [''])[0];
    return { p: p, n: norm(n), h: norm(n + ' ' + p.cat + ' ' + c) };
  });
  function buscar(t) {
    var q = norm(t), w = q.split(' ');
    if (!q) return [];
    var r = H.filter(function (x) { return w.every(function (s) { return x.h.indexOf(s) >= 0; }); });
    return r.filter(function (x) { return x.n.indexOf(q) === 0; }).concat(r.filter(function (x) { return x.n.indexOf(q) !== 0; })).map(function (x) { return x.p; });
  }
  window.TAW_BUSCA = { buscar: buscar, norm: norm };

  /* ---------- Panel ---------- */
  var dlg = $('#buscar'), campo = dlg && $('#buscar-q');
  if (!A || !campo) return;
  var esc = A.esc, MAX = 6, COLS = [['BOTAS', 'Botas'], ['BORCEGOS', 'Borcegos'], ['SANDALIAS', 'Sandalias'], ['OJOTAS', 'Ojotas'], ['ACCESORIOS', 'Accesorios']];
  var caja = document.createElement('div'), res = document.createElement('div'), est = document.createElement('p'), ops = [], act = -1, tm = 0;
  caja.className = 'busca'; res.className = 'busca__in'; res.id = 'busca-res';
  est.className = 'sr-only'; est.setAttribute('role', 'status'); est.setAttribute('aria-live', 'polite');
  caja.appendChild(est); caja.appendChild(res); dlg.appendChild(caja);
  campo.setAttribute('role', 'combobox'); campo.setAttribute('aria-controls', 'busca-res'); campo.setAttribute('aria-autocomplete', 'list');
  campo.setAttribute('aria-expanded', 'false');

  var cols = function () {
    return '<h2 class="busca__tit">Colecciones</h2><ul class="busca__cols">' + COLS.map(function (c) {
      return '<li><a class="busca__col" href="coleccion.html?cat=' + encodeURIComponent(c[0]) + '">' + c[1] + '</a></li>';
    }).join('') + '</ul>';
  };
  var fila = function (p, i) {
    var f = p.fotos[0];
    return '<a class="busca__fila" role="option" tabindex="-1" aria-selected="false" id="busca-o' + i + '" href="producto.html?p=' + p.id + '">' +
      '<span class="busca__foto">' + (f ? '<img src="' + A.url(f, 480) + '" width="56" height="56" alt="" decoding="async">' : '') + '</span>' +
      '<span class="busca__txt"><span class="busca__nom">' + esc(A.nom(p)) + '</span><span class="busca__precio"><span class="sr-only">Precio </span>' + A.precioHTML(p) + '</span></span></a>';
  };
  function marcar() {
    ops.forEach(function (o, i) { o.setAttribute('aria-selected', i === act ? 'true' : 'false'); });
    if (act >= 0) { campo.setAttribute('aria-activedescendant', ops[act].id); ops[act].scrollIntoView({ block: 'nearest' }); }
    else campo.removeAttribute('aria-activedescendant');
  }
  var sig = '';   /* ids de las filas a la vista: si no cambian al escribir, las fotos no se vuelven a armar (sin parpadeo) */
  function render() {
    var q = campo.value.replace(/\s+/g, ' ').trim(), r = q ? buscar(q) : [], n = r.length, h, s = '';
    var ids = r.slice(0, MAX).map(function (p) { return p.id; }).join(), ver = 'Ver ' + (n === 1 ? 'el resultado' : 'los ' + n + ' resultados');
    if (n) s = n + (n === 1 ? ' resultado' : ' resultados') + ' para ' + q;
    if (n && ids === sig) { var v = $('#busca-ov', res); v.href = 'coleccion.html?q=' + encodeURIComponent(q); v.textContent = ver; }
    else {
      sig = ids;
      if (!q) h = cols();
      else if (!n) { h = '<p class="busca__no">No encontramos «' + esc(q) + '»</p>' + cols(); s = 'Sin resultados para ' + q; }
      else h = '<div class="busca__filas" role="group" aria-label="Piezas">' + r.slice(0, MAX).map(fila).join('') + '</div>' +
        '<a class="txt busca__ver" role="option" tabindex="-1" aria-selected="false" id="busca-ov" href="coleccion.html?q=' + encodeURIComponent(q) + '">' + ver + '</a>';
      res.innerHTML = h;
    }
    if (n) { res.setAttribute('role', 'listbox'); res.setAttribute('aria-label', 'Resultados'); } else { res.removeAttribute('role'); res.removeAttribute('aria-label'); }
    ops = Array.prototype.slice.call(res.querySelectorAll('[role="option"]'));
    act = -1; marcar();
    campo.setAttribute('aria-expanded', n ? 'true' : 'false');
    clearTimeout(tm); tm = setTimeout(function () { est.textContent = s; }, 400);   /* el lector dice el conteo al dejar de escribir */
  }
  campo.addEventListener('input', render);
  campo.addEventListener('keydown', function (e) {
    var k = e.key, n = ops.length;
    if ((k === 'ArrowDown' || k === 'ArrowUp') && n) {
      e.preventDefault();
      act = k === 'ArrowDown' ? (act + 1 >= n ? -1 : act + 1) : (act < 0 ? n - 1 : act - 1);
      marcar();
    } else if (k === 'Enter' && act >= 0) { e.preventDefault(); ops[act].click(); }
    else if (k === 'Escape') { e.preventDefault(); dlg.close(); }   /* en un campo de búsqueda Esc borra el texto: acá cierra */
  });
  /* Un clic en el hueco del panel (fuera de lo que se ve) no lo cierra; solo el velo de abajo */
  dlg.addEventListener('click', function (e) { if (e.target === dlg && e.clientY <= dlg.getBoundingClientRect().bottom) e.stopImmediatePropagation(); }, true);
  dlg.addEventListener('close', function () { act = -1; marcar(); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-abrir="buscar"]')) campo.select(); });
  render();
  if (dlg.open) campo.focus();   /* el primer clic abrió la hoja antes de que este archivo llegara */
})();
