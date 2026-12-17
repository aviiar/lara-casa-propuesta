/* Lara Casa · propuesta b2: el listado (coleccion.html). Lógica de la D6 (coleccion.js y filtros.js) adaptada: talles 35 a 45 y pares ("35/36"), categorías de datos.js,
   color que sale del nombre. Estado en la URL (?cat=&g=&talle=&color=&orden=&q=), "Ver más" de 12 en 12, "Seguí mirando" con menos de 4 piezas y vacío con "Borrar filtros".
   Es una muestra de 24 piezas de las 138 de la tienda. No hay "más vendidos" ni "fecha": el catálogo no trae esos datos. */
(function () {
  'use strict';
  var T = window.TAW_D3, D = window.TAW_DATOS;
  if (!T || !D) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };
  var PAGINA = 12, MIRA = ['9096753971413', '9340868559061', '9340818358485', '8397061783765', '8397028229333', '9387791319253'];
  var NOMBRES = { MUJER: 'Mujer', HOMBRE: 'Hombre', BOTAS: 'Botas', BORCEGOS: 'Borcegos', SANDALIAS: 'Sandalias', OJOTAS: 'Ojotas', TEXANAS: 'Texanas', SUECOS: 'Suecos', ACCESORIOS: 'Accesorios', SALE: 'Sale' };
  var ORDENES = [['', 'Más relevantes'], ['az', 'Nombre: A a Z'], ['za', 'Nombre: Z a A'], ['menor', 'Precio: menor a mayor'], ['mayor', 'Precio: mayor a menor']];
  T.sizes = '(min-width: 900px) 25vw, 50vw';

  /* Color: sale de las palabras del nombre (la tienda no publica el color como dato aparte) */
  function colorDe(p) {
    var n = norm(p.nombre);
    if (/\bn\/blanco\b/.test(n)) return 'Negro y blanco';
    if (/off white/.test(n)) return 'Off white';
    if (/chocolate/.test(n)) return 'Chocolate';
    if (/marron/.test(n)) return 'Marrón';
    if (/negro/.test(n)) return 'Negro';
    if (/blanco/.test(n)) return 'Blanco';
    return '';
  }
  /* Talle: el número, o un par "35/36" que sirve para los dos números; solo cuenta si hay stock */
  function tieneTalle(p, t) {
    return p.talles.some(function (x) { return T.stockDe(x) > 0 && x[0].split('/').indexOf(t) >= 0; });
  }
  var enSale = function (p) { return p.antes && p.antes > p.precio; };

  var qs = new URLSearchParams(location.search);
  var E = { cat: (qs.get('cat') || '').toUpperCase(), g: (qs.get('g') || '').toUpperCase(), talle: qs.get('talle') || '', color: qs.get('color') || '', orden: qs.get('orden') || '', q: qs.get('q') || '' };
  if (!NOMBRES[E.cat]) E.cat = '';
  if (E.g !== 'MUJER' && E.g !== 'HOMBRE') E.g = '';
  var visibles = PAGINA;

  function base() {
    var q = norm(E.q).split(' ').filter(Boolean);
    return D.productos.filter(function (p) {
      if (E.cat === 'MUJER' || E.cat === 'HOMBRE') { if (p.g !== E.cat) return false; }
      else if (E.cat === 'SALE') { if (!enSale(p)) return false; }
      else if (E.cat && p.cat !== E.cat) return false;
      if (E.g && p.g !== E.g) return false;
      if (q.length) { var h = norm(p.nombre + ' ' + p.cat + ' ' + colorDe(p)); if (!q.every(function (w) { return h.indexOf(w) >= 0; })) return false; }
      return true;
    });
  }
  function filtrar(ps) {
    return ps.filter(function (p) { return (!E.talle || tieneTalle(p, E.talle)) && (!E.color || norm(colorDe(p)) === E.color); });
  }
  function ordenar(ps) {
    var l = ps.slice(), n = function (p) { return T.nom(p); };
    if (E.orden === 'az') l.sort(function (a, b) { return n(a).localeCompare(n(b), 'es'); });
    else if (E.orden === 'za') l.sort(function (a, b) { return n(b).localeCompare(n(a), 'es'); });
    else if (E.orden === 'menor') l.sort(function (a, b) { return a.precio - b.precio; });
    else if (E.orden === 'mayor') l.sort(function (a, b) { return b.precio - a.precio; });
    return l;
  }

  var ul = $('[data-lista]'), tit = $('[data-titulo]'), cuenta = $('[data-cuenta]'), mas = $('[data-mas]'), masT = $('[data-mas-t]'), vacio = $('[data-vacio]'), mira = $('[data-mira]'), miraUl = $('[data-mira-lista]');
  var dlg = $('#filtro'), fTalles = $('[data-f-talles]'), fColores = $('[data-f-colores]'), fOrden = $('[data-f-orden]'), fVer = $('[data-f-ver]'), fBorrar = $('[data-f-borrar]'), titMin = $('[data-titulo-min]'), miga = $('[data-miga-actual]'), vBorrar = $('[data-vacio-borrar]');

  function url() {
    var p = new URLSearchParams();
    ['cat', 'g', 'talle', 'color', 'orden', 'q'].forEach(function (k) { if (E[k]) p.set(k, E[k]); });
    var s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) { /* abierto como archivo: sin URL */ }
  }
  function nombreLista() {
    if (E.q) return 'Resultados para «' + E.q + '»';
    return (E.cat ? NOMBRES[E.cat] : 'Todo') + (E.g && E.cat !== E.g ? '\u00A0· ' + NOMBRES[E.g] : '');
  }
  function totalTienda() {
    if (E.q || (E.g && E.cat && E.cat !== E.g)) return 0;
    if (!E.cat) return D.totalCatalogo;
    var c = D.categorias.filter(function (x) { return x.nombre === E.cat; })[0];
    return c ? c.total : 0;
  }
  function seguir(excluir) {
    var ids = excluir.map(function (p) { return p.id; });
    return MIRA.concat(D.productos.map(function (p) { return p.id; })).map(T.prod).filter(function (p, i, a) { return p && ids.indexOf(p.id) < 0 && a.indexOf(p) === i; }).slice(0, 4);
  }

  /* b3, ritmo de revista: tras la pieza 8, 20 y 32 va una foto de modelo (de una de las 4 piezas que siguen) que lleva a esa pieza. No es una pieza más. */
  function editoriales(shown) {
    var puestas = 0;
    [8, 20, 32].forEach(function (k) {
      if (shown.length < k + 4) return;
      var p = shown.slice(k, k + 4).filter(function (x) { return T.modelo(x, 800); })[0]; if (!p) return;
      var li = document.createElement('li'); li.className = 'ed';
      li.innerHTML = '<a href="producto.html?p=' + p.id + '"><img src="' + T.modelo(p, 800) + '" srcset="' + T.modelo(p, 640) + ' 640w, ' + T.modelo(p, 1024) + ' 1024w" sizes="(min-width: 900px) 50vw, 100vw" width="800" height="1000" alt="' + T.esc(T.nom(p)) + ', foto de la galería" loading="lazy" decoding="async"><span class="ed__t">' + T.esc(T.nom(p)) + ' <span aria-hidden="true">›</span></span></a>';
      ul.insertBefore(li, ul.children[k + puestas]); puestas++;
    });
  }
  function pintar(nuevas) {
    var res = ordenar(filtrar(base())), n = res.length, shown = res.slice(0, visibles), tt = totalTienda(), nombre = nombreLista(), antes = visibles - PAGINA;
    tit.textContent = nombre + (tt ? ' (' + tt + ')' : '');
    tit.toggleAttribute('data-q', !!E.q);   /* búsqueda: título con su propio tamaño */
    if (titMin) titMin.textContent = nombre;
    miga.textContent = nombre;
    document.title = nombre + ' | Lara Casa';
    cuenta.textContent = E.q ? n + (n === 1 ? ' pieza' : ' piezas') + ' en esta muestra (la tienda tiene ' + D.totalCatalogo + ' en total)' : (n === D.productos.length ? 'Las ' + n + ' piezas de esta muestra' : n + (n === 1 ? ' pieza' : ' piezas') + ' de las ' + D.productos.length + ' de esta muestra') + ' (la tienda tiene ' + D.totalCatalogo + ')';   /* b4: decía "24 piezas en esta muestra de 24" */
    T.pintarGrilla(ul, shown, true);
    editoriales(shown);
    ul.hidden = !n;
    if (!nuevas && n && T.entrada) T.entrada(ul);   /* b4: al entrar y al cambiar de categoría o filtro, las primeras 8 que se ven entran escalonadas */
    ul.hidden = !n;
    vacio.hidden = n > 0;
    if (!n) { var vp = $$('p', vacio); vp[0].textContent = E.q ? 'No encontramos «' + E.q + '»' : 'No hay piezas con esos filtros'; vp[1].textContent = E.q ? 'Probá con otra palabra.' : 'Probá con otro talle o quitá algún filtro.'; }
    mas.hidden = n - shown.length <= 0;
    masT.textContent = 'Viendo ' + shown.length + ' de ' + n;
    mira.hidden = n >= 4;
    if (n < 4) T.pintarGrilla(miraUl, seguir(res), false);
    fVer.textContent = 'Ver ' + n + (n === 1 ? ' producto' : ' productos');
    fBorrar.hidden = !(E.talle || E.color);
    vBorrar.hidden = !(E.talle || E.color || E.q);
    if (nuevas) { var c = $$('.pieza__nom', ul)[antes]; if (c) c.focus(); }
    url();
  }

  /* Hoja del filtro: talle (35 a 45), color y orden */
  function opciones() {
    var b = base(), colores = [], talles = [], i;
    for (i = 35; i <= 45; i++) talles.push(String(i));
    b.forEach(function (p) { var c = colorDe(p); if (c && colores.indexOf(c) < 0) colores.push(c); });
    fTalles.innerHTML = talles.map(function (t) {
      var hay = b.some(function (p) { return tieneTalle(p, t); });
      return '<button type="button" class="talle" data-talle="' + t + '" aria-pressed="' + (E.talle === t) + '"' + (hay || E.talle === t ? '' : ' aria-disabled="true"') + '><span class="sr-only">Talle </span>' + t + '</button>';
    }).join('');
    fColores.innerHTML = colores.length ? colores.map(function (c) { return '<button type="button" class="talle" data-color="' + norm(c) + '" aria-pressed="' + (E.color === norm(c)) + '">' + c + '</button>'; }).join('') : '<p class="falta">Sin colores en esta lista.</p>';
    fOrden.innerHTML = ORDENES.map(function (o) { return '<label><input type="radio" name="orden" value="' + o[0] + '"' + (E.orden === o[0] ? ' checked' : '') + '>' + o[1] + '</label>'; }).join('');
  }
  function cambiar() { visibles = PAGINA; opciones(); pintar(); }
  fTalles.addEventListener('click', function (e) {
    var b = e.target.closest('[data-talle]'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
    var t = b.dataset.talle; E.talle = E.talle === t ? '' : t; cambiar();
    var nb = $('[data-talle="' + t + '"]', fTalles); if (nb) nb.focus();
  });
  fColores.addEventListener('click', function (e) {
    var b = e.target.closest('[data-color]'); if (!b) return;
    var c = b.dataset.color; E.color = E.color === c ? '' : c; cambiar();
    var nb = $('[data-color="' + c + '"]', fColores); if (nb) nb.focus();
  });
  fOrden.addEventListener('change', function (e) { E.orden = e.target.value; visibles = PAGINA; pintar(); });
  fBorrar.addEventListener('click', function () { E.talle = ''; E.color = ''; cambiar(); $('.hoja__x', dlg).focus(); });
  vBorrar.addEventListener('click', function () { E.talle = ''; E.color = ''; E.q = ''; cambiar(); var l = $('.pieza__nom', ul); if (l) l.focus(); });
  $('button', mas).addEventListener('click', function () { visibles += PAGINA; pintar(true); });

  opciones(); pintar();
})();
