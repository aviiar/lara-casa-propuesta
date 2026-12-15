/* Lara Casa · propuesta b4 (b3 "Pasarela al límite" + card de producto nueva, pie chico, barra sin †, desplegable estable, entrada de tarjetas). Base b3/b2. Agrega: cabecera que se esconde al bajar y vuelve al subir, foto con modelo al pasar el cursor,
   foco que lleva la página a la tarjeta de la fila fijada. El parallax es todo CSS (animation-timeline); acá no hay nada que escriba estilos por scroll.
   [b2] (Pasarela, tienda completa): JS de todas las páginas. Cabecera que cambia sobre la foto, desplegable (Esc), menú de móvil con submenús,
   hojas (foco y Esc), buscador y carrito que se piden al primer uso, celda de producto, compra rápida. Expone TAW_D3 (lo usan carro.js, buscar.js, coleccion.js, ficha.js y carrito.js).
   Sin listeners de scroll. Del motor de la D6 se conserva: apertura y cierre de hojas, helpers de precio y foto, compra rápida y carga diferida del carrito. */
(function () {
  'use strict';
  var D = window.TAW_DATOS, B = window.TAW_BOLSA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var miles = function (n) { return '$' + Math.round(n).toLocaleString('es-AR'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var movimiento = matchMedia('(prefers-reduced-motion: no-preference)');
  /* Pide un script (o un css) al hacer falta */
  var pide = function (f, css) { var e = document.createElement(css ? 'link' : 'script'); if (css) e.rel = 'stylesheet'; e[css ? 'href' : 'src'] = f; document.head.appendChild(e); return e; };

  function fundido(el) { if (el && movimiento.matches && el.animate) el.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }); }
  function poner(el, txt) { if (!el || el.textContent === txt) return; el.textContent = txt; fundido(el); }

  /* Cabecera: transparente sobre la foto (.tope--foto); pasada la portada gana fondo blanco (.baja). El centinela está al pie de la portada. */
  var cab = $('[data-cab]'), cen = $('[data-centinela]');
  /* (b3: el estado .baja se calcula en cada cuadro de scroll, no con IntersectionObserver: un salto largo, un ancla o recargar a mitad de página no dispara el observador y dejaba la cabecera transparente sobre blanco) */
  function baja() { if (cab && cen) cab.classList.toggle('baja', cen.getBoundingClientRect().top < cab.offsetHeight); }
  baja(); addEventListener('load', baja);

  /* b3: la cabecera se esconde al bajar y vuelve al subir. Escucha 'scroll' con passive y un solo cuadro por vez. Queda fija con un panel abierto,
     con el cursor o el foco adentro y cerca del tope; con el teclado, al enfocar algo vuelve. Solo cambia un class: el movimiento es transform en CSS. */
  var raiz = document.documentElement, ultimo = scrollY, acum = 0, libre = true, MIN = $('.col__cab') ? 320 : 200, pin = $('[data-pinta]');
  function revisar() {
    libre = true; baja();
    var y = scrollY, dy = y - ultimo; ultimo = y;
    if (pin && getComputedStyle(pin).height !== getComputedStyle(pin.firstElementChild).height) MIN = Math.max(200, pin.offsetTop + pin.offsetHeight - innerHeight + 160);   /* portada fijada: la cabecera queda mientras dura */
    if (dy * acum < 0) acum = 0;
    acum += dy;
    if (y <= MIN || acum < -12) raiz.classList.remove('oculta');
    else if (acum > 30 && cab && !cab.matches(':hover, :focus-within') && !$('dialog[open]')) raiz.classList.add('oculta');
  }
  addEventListener('scroll', function () { if (libre) { libre = false; requestAnimationFrame(revisar); } }, { passive: true });
  document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) raiz.classList.remove('oculta'); });

  /* b3: fila fijada (home). Si la fila se mueve con el scroll, enfocar una tarjeta lleva la página al punto donde esa tarjeta queda a la vista */
  var fila = $('[data-carril]');
  if (fila) fila.addEventListener('focusin', function (e) {
    var li = e.target.closest('.celda'), pin = $('.carril__pin', fila), riel = $('.carril__riel', fila);
    if (!li || getComputedStyle(pin).position !== 'sticky') return;
    var viaje = riel.scrollWidth - pin.clientWidth; if (viaje <= 0) return;
    var meta = Math.max(0, Math.min(viaje, li.offsetLeft - (pin.clientWidth - li.offsetWidth) / 2)), dist = fila.offsetHeight - pin.offsetHeight;
    scrollTo(0, fila.getBoundingClientRect().top + scrollY + dist * meta / viaje);
  });

  /* Desplegable de escritorio (b4: no se cierra solo). El panel se abre con la clase .abre en el li (no con :hover): al salir del menú espera 300 ms y durante ese rato sigue recibiendo el mouse;
     pasar de MUJER a HOMBRE (o a otro enlace) espera 250 ms para no cambiar de panel mientras el mouse cruza en diagonal hacia el panel abierto. Esc lo cierra; con el teclado abre con el foco. */
  var nav = $('.cab__nav');
  if (nav) {
    var lis = $$('.cab__nav > ul > li', nav), conPanel = lis.filter(function (li) { return $('.mega', li); }), actual = null, tAbre = 0, tCierra = 0;
    var abre = function (li) { conPanel.forEach(function (x) { x.classList.toggle('abre', x === li); }); actual = li; nav.classList.remove('cierra'); };
    var cierra = function () { conPanel.forEach(function (x) { x.classList.remove('abre'); }); actual = null; };
    lis.forEach(function (li) {
      li.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        clearTimeout(tCierra); clearTimeout(tAbre);
        var panel = !!$('.mega', li); if (actual === li) return;
        if (panel && !actual) abre(li);
        else if (actual) tAbre = setTimeout(function () { if (panel) abre(li); else cierra(); }, 250);
      }, { passive: true });
    });
    nav.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; clearTimeout(tAbre); clearTimeout(tCierra); tCierra = setTimeout(cierra, 300); }, { passive: true });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (actual || nav.contains(document.activeElement))) { clearTimeout(tAbre); clearTimeout(tCierra); cierra(); nav.classList.add('cierra'); } });
    nav.addEventListener('focusout', function () { setTimeout(function () { if (!nav.contains(document.activeElement)) nav.classList.remove('cierra'); }, 0); });
    nav.addEventListener('focusin', function () { nav.classList.remove('cierra'); });
  }

  /* Pie (b4): Ayuda, Lara Casa Palermo y Redes son acordeones solo en celular; en escritorio quedan abiertos (el HTML los trae abiertos: sin JS se ve todo) */
  var acs = $$('[data-pie-ac]');
  if (acs.length) {
    var ancho = matchMedia('(min-width: 900px)');   /* el mismo corte que usa el CSS del pie */
    var sinc = function () { acs.forEach(function (d) { d.open = ancho.matches; $('summary', d).tabIndex = ancho.matches ? -1 : 0; }); };
    sinc(); ancho.addEventListener('change', sinc);
  }

  /* Novedades por email (conceptual): ningún campo lleva name y no se envía nada */
  var nov = $('[data-novedades]');
  if (nov) nov.addEventListener('submit', function (e) {
    e.preventDefault();
    var g = $('input[name="nov-g"]:checked', nov), m = $('#nov-e', nov), msg = $('[data-nov-msg]', nov), v = m.value.trim();
    var err = !g ? 'Elegí Mujer u Hombre.' : !v ? 'Escribí tu email.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? 'Revisá el email: falta el @ o el dominio.' : '';
    msg.textContent = err || 'Listo. Cuando esté conectado, te vas a sumar a la lista de ' + g.value.toLowerCase() + '.';
    if (err) (g ? m : $('input[name="nov-g"]', nov)).focus();
  });

  /* Hojas: showModal atrapa el foco; Esc cierra y el foco vuelve a quien abrió */
  var origen = null;
  function abrir(d, desde) { origen = desde || document.activeElement; if (d && !d.open) d.showModal(); }
  $$('dialog.hoja').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () {
      var o = origen && document.contains(origen) && origen.offsetParent !== null ? origen : ($('.cab__menu') && $('.cab__menu').offsetParent ? $('.cab__menu') : $('[data-bolsa]'));
      if (o) o.focus();
    });
    $$('[data-cerrar]', d).forEach(function (b) { b.addEventListener('click', function () { d.close(); }); });
  });
  $$('[data-abrir]:not([data-abrir="carrito"])').forEach(function (b) {
    b.addEventListener('click', function () { abrir($('#' + b.dataset.abrir), b); });
  });

  /* Menú de móvil: la lista y los submenús comparten el panel. Un › abre el submenú (con "‹ NOMBRE" arriba para volver); al cerrar vuelve a la lista */
  var menu = $('#menu');
  if (menu) {
    var vista = function (n, enfocar) {
      $$('.menu__vista', menu).forEach(function (v) { v.hidden = v.dataset.vista !== n; });
      var v = $('.menu__vista[data-vista="' + n + '"]', menu);
      if (enfocar && v) { var f = $('.menu__atras', v) || $('a, button', v); if (f) f.focus(); }
    };
    menu.addEventListener('click', function (e) {
      var s = e.target.closest('[data-sub]'), a = e.target.closest('[data-atras]');
      if (s) { vista(s.dataset.sub, true); menu.dataset.desde = s.dataset.sub; }
      else if (a) { vista('raiz'); var o = $('[data-sub="' + menu.dataset.desde + '"]', menu); if (o) o.focus(); }
      else if (e.target.closest('a[href]')) menu.close();
    });
    menu.addEventListener('close', function () { vista('raiz'); });
  }

  /* Buscador: buscar.css y buscar.js, al primer uso de BUSCAR (puntero, foco o toque) */
  var pideB = function (e) { if (!window.TAW_BUSCAR_P && (e.type !== 'focus' || e.target.matches(':focus-visible'))) window.TAW_BUSCAR_P = pide('css/buscar.css', 1) && pide('js/buscar.js'); };
  $$('[data-abrir="buscar"]').forEach(function (b) { ['pointerenter', 'focus', 'touchstart', 'click'].forEach(function (ev) { b.addEventListener(ev, pideB, { passive: true }); }); });

  var T = window.TAW_D3 = { cuotas: function (precio) { var n = B ? B.umbrales.nCuotasDe(precio) : 0; return n ? n + ' cuotas sin interés de ' + miles(precio / n) : ''; }, pide: pide, poner: poner, miles: miles, esc: esc, movimiento: movimiento };

  /* Carrito: carro.js y sus dos CSS (filas y panel, en paralelo) se piden al primer indicio de uso; cb corre cuando llegaron los tres. */
  var carroPed = null, abriendo = false;
  function cargarCarro(cb) {
    if (T.abrirCarrito) { if (cb) cb(); return; }
    if (!$('#carrito')) return;
    var o = carroPed;
    if (!o) {
      o = carroPed = { n: 3, f: [] };
      var ok = function () { if (--o.n) return; var f = o.f; o.f = []; f.forEach(function (g) { g(); }); };
      [['link[href="css/carro-filas.css"]', 'css/carro-filas.css', 1], ['link[href="css/carro-panel.css"]', 'css/carro-panel.css', 1], ['script[src="js/carro.js"]', 'js/carro.js', 0]].forEach(function (a) {
        var e = $(a[0]), nuevo = !e; if (nuevo) e = pide(a[1], a[2]);
        if (e.sheet) return ok();
        e.addEventListener('load', ok);
        e.addEventListener('error', function () { if (nuevo) e.remove(); if (carroPed === o) carroPed = null; abriendo = false; });   /* sin red: el próximo toque reintenta */
      });
    }
    if (cb) { if (o.n) o.f.push(cb); else cb(); }
  }
  /* Intención: puntero encima, foco o toque sobre CARRITO o el +; reposo: terminada la carga, salvo con ahorro de datos */
  ['pointerover', 'focusin', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!T.abrirCarrito && e.target.closest && e.target.closest('[data-abrir="carrito"], .pieza__agregar, .pieza__t, [data-agregar]')) cargarCarro(); }, { passive: true });
  });
  var reposo = function () {
    if (navigator.connection && navigator.connection.saveData) return;
    if (window.requestIdleCallback) requestIdleCallback(function () { cargarCarro(); }, { timeout: 4000 }); else setTimeout(cargarCarro, 2500);
  };
  if (document.readyState === 'complete') reposo(); else addEventListener('load', reposo);
  /* Clic en CARRITO antes de que llegue carro.js: se abre apenas llega (después, abre el listener de carro.js) */
  $$('[data-abrir="carrito"]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (T.abrirCarrito || abriendo || !$('#carrito')) return;
      abriendo = true;
      if (B) B.olvidarUltima();
      cargarCarro(function () { abriendo = false; if (T.abrirCarrito) T.abrirCarrito(b); });
    });
  });

  /* Número del carrito: en el HTML de cada página, con su nombre accesible */
  function pintarN() {
    if (!B) return;
    var n = B.totales().unidades;
    $$('[data-n]').forEach(function (el) { poner(el, String(n)); });
    $$('[data-bolsa]').forEach(function (el) { el.setAttribute('aria-label', 'Carrito, ' + n + (n === 1 ? ' producto' : ' productos')); });
  }
  if (!D) { pintarN(); return; }

  var TAM = [480, 640, 1024];
  /* Shopify: el nombre de archivo ya trae su extensión y el ancho va por parámetro (?width=640): D.sinExt */
  var url = function (f, w) { var s = f.s || TAM, t = s.indexOf(w) >= 0 ? w : s[s.length - 1]; return D.cdn + f.b + (D.sinExt ? D.sufijos[t] : D.sufijos[t] + '.' + (f.e || 'webp')); };
  var set = function (f) { return (f.s || TAM).map(function (w) { return url(f, w) + ' ' + w + 'w'; }).join(', '); };
  var prod = function (id) { return D.productos.filter(function (p) { return p.id === id; })[0]; };
  var nom = function (p) { return p.nombre.replace(/^NEW /, ''); };
  var precioHTML = function (p) {
    var antes = p.antes && p.antes > p.precio ? p.antes : 0;
    return (antes ? '<span class="rebaja">' : '') + miles(p.precio) + (antes ? '</span> <s><span class="sr-only">Antes </span>' + miles(antes) + '</s>' : '');
  };
  /* Calzado: talle de dos cifras (35 a 45) o par ("35/36"); lo demás (color de un accesorio) queda tal cual */
  var TALLE = /^[0-9]{2}(\/[0-9]{2})?$/;
  var tok = function (n) { n = String(n).trim(); return TALLE.test(n) ? n : ''; };
  var rotulos = function (p) {
    var tks = p.talles.map(function (t) { return tok(t[0]); });
    return p.talles.map(function (t, k) { return tks[k] && tks.indexOf(tks[k]) === tks.lastIndexOf(tks[k]) ? tks[k] : (t[0] || 'Único'); });
  };
  var stockDe = function (t) { return t[1] === null ? (t[2] ? Infinity : 0) : t[1]; };
  var agotada = function (p) { return p.talles.length > 0 && p.talles.every(function (t) { return stockDe(t) === 0; }); };
  var enBolsa = function (p) { return B ? B.leer().filter(function (x) { return x.id === p.id; }).reduce(function (s, x) { return s + x.cant; }, 0) : 0; };
  function pintarBolsa(raiz) {
    var n = {}; if (B) B.leer().forEach(function (x) { n[x.id] = (n[x.id] || 0) + x.cant; });
    $$('.pieza', raiz || document).forEach(function (li) {
      var l = $('.pieza__enbolsa', li), c = n[li.dataset.id] || 0; if (!l) return;
      if (c > 0) l.textContent = 'En el carrito · ' + c;
      l.classList.toggle('si', c > 0); l.setAttribute('aria-hidden', c > 0 ? 'false' : 'true');
    });
  }

  /* b4 · Card de producto. Estructura:
     li.pieza.celda > .pieza__media (degradé gris, calzado parado con sombra de piso, etiqueta, curva de talles, barra de talles) + .pieza__pie (nombre, precio, transferencia, "+").
     Etiquetas solo con datos reales: "−N%" sale de precio y antes (hacia abajo); "Agotado" si ningún talle tiene stock. La curva sale de talles con stock.
     Mouse: foto con modelo (se pide al primer hover o foco) y barra de talles que agrega al carrito. Táctil: fotos deslizables (producto, modelo) y el + de la compra rápida. */
  var SIZES = '(min-width: 700px) min(33.4vw, 600px), 66vw';
  var CDN = 'https://cdn.shopify.com/s/files/1/0677/9004/5397/files/';
  /* Archivo de la foto con modelo de cada pieza (de su galería en galerias.js, elegida mirando la hoja de contacto el 2026-12-14); las que no figuran no cambian de foto. CDN de la tienda, sin bajar nada. */
  var MODELO = {"9096753971413":"IMG_2118.jpg","9340868559061":"contenido-15.jpg","9340818358485":"dominant-negra-2-webp.webp","15454578999509":"IMG_7477.webp","8397061783765":"carbono-02.jpg","8397028229333":"moraalarconn_76.jpg","8738844278997":"Mesa_de_trabajo_1_copia_9_72x_1.webp","8738842116309":"Mesa_de_trabajo_1_copia_6_72x_2.webp","9387791319253":"man-19.jpg","9539871342805":"contenido-martina-offwhite02.webp","15615247155413":"2026-11-2420553.jpg","9340872589525":"contenido-04.jpg","8388361945301":"39e0d5da-9a0d-4ca9-ba7d-5bfb6af169b3.jpg","8387985080533":"IMG_2316.jpg","9004045304021":"malbec-produccion-1_378851bb-ad90-446d-8a68-980d0a2b26f8.webp"};
  function modelo(p, w) { return MODELO[p.id] ? CDN + MODELO[p.id] + '?width=' + (w || 640) : ''; }
  var FINO = '(hover: hover) and (pointer: fine)';   /* el mismo corte que usa el CSS */
  var fino = matchMedia(FINO);

  /* Curva de talles con stock: "36—42", o con huecos "35·37·38" (los pares "35/36" cuentan los dos números) */
  function curva(p) {
    var ns = [];
    p.talles.forEach(function (t) { if (stockDe(t) > 0) String(t[0]).split('/').forEach(function (x) { if (/^[0-9]{2}$/.test(x) && ns.indexOf(+x) < 0) ns.push(+x); }); });
    ns.sort(function (a, b) { return a - b; });
    var r = [], i;
    for (i = 0; i < ns.length; i++) { if (r.length && ns[i] === r[r.length - 1][1] + 1) r[r.length - 1][1] = ns[i]; else r.push([ns[i], ns[i]]); }
    return r.map(function (x) { return x[0] === x[1] ? x[0] : x[1] === x[0] + 1 ? x[0] + '·' + x[1] : x[0] + '—' + x[1]; }).join('·');
  }
  /* Barra de talles (solo con mouse): un botón por talle, los agotados con aria-disabled; con un solo talle, AGREGAR */
  function barra(p, n) {
    var rot = rotulos(p), num = p.talles.some(function (t) { return tok(t[0]); }), primero = true;
    if (p.talles.length === 1) {
      return '<div class="pieza__bar" role="group" aria-label="Agregar ' + n + '"><p class="pieza__bar-t" role="status" data-txt=""></p>' +
        '<button type="button" class="pieza__t pieza__t--uno" data-k="0" aria-label="Agregar ' + n + '">Agregar</button></div>';
    }
    var txt = num ? 'Elegí tu talle' : 'Elegí una opción';
    return '<div class="pieza__bar" role="group" aria-label="' + (num ? 'Talles de ' : 'Opciones de ') + n + '"><p class="pieza__bar-t" role="status" data-txt="' + txt + '">' + txt + '</p><div class="pieza__ts">' +
      p.talles.map(function (t, k) {
        var s = stockDe(t), ti = s && primero ? 0 : -1; if (s) primero = false;
        return '<button type="button" class="pieza__t" data-k="' + k + '" tabindex="' + ti + '" aria-label="Agregar ' + n + ', ' + (num ? 'talle ' : '') + esc(rot[k]) + (s ? '' : ', sin stock') + '"' + (s ? '' : ' aria-disabled="true"') + '>' + esc(rot[k]) + '</button>';
      }).join('') + '</div></div>';
  }
  function pieza(p, pri) {
    var f = p.fotos[0], n = esc(nom(p)), ago = agotada(p), nb = enBolsa(p), mod = MODELO[p.id] ? 1 : 0, tactil = !fino.matches;
    var antes = p.antes && p.antes > p.precio ? p.antes : 0, pct = antes ? Math.floor((antes - p.precio) / antes * 100 + 1e-9) : 0, cv = ago ? '' : curva(p);
    var tag = ago ? '<span class="pieza__tag pieza__tag--ago">Agotado</span>' : pct ? '<span class="pieza__tag pieza__tag--of"><span class="sr-only">Descuento </span>&minus;' + pct + '%</span>' : '';
    var href = 'producto.html?p=' + p.id;
    return '<li class="pieza celda' + (ago ? ' pieza--agotada' : '') + (mod ? ' pieza--mod' : '') + '" data-id="' + p.id + '"' + (tactil && mod ? ' data-alt="1" data-v="0"' : '') + '>' +
      '<div class="pieza__media">' +
      '<a class="pieza__lienzo" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      '<span class="pieza__foto"><span class="pieza__piso"></span><img class="pieza__img" src="' + url(f, 640) + '" srcset="' + set(f) + '" sizes="' + (T.sizes || SIZES) + '" width="640" height="640" alt="" decoding="async"' + (pri ? ' fetchpriority="high"' : ' loading="lazy" data-tarde') + '></span>' +
      (tactil && mod ? '<span class="pieza__foto pieza__foto--mod"><img class="pieza__alt cargada" src="' + modelo(p, 640) + '" width="640" height="800" alt="" loading="lazy" decoding="async"></span>' : '') +
      '</a>' +
      '<div class="pieza__tags">' + tag + '<p class="pieza__enbolsa' + (nb ? ' si' : '') + '"' + (nb ? '' : ' aria-hidden="true"') + '>' + (nb ? 'En el carrito · ' + nb : '') + '</p></div>' +
      (cv ? '<p class="pieza__curva"><span class="sr-only">Talles </span>' + cv + '</p>' : '') +
      (tactil && mod ? '<span class="pieza__puntos" aria-hidden="true"><i></i><i></i></span>' : '') +
      (ago ? '' : '<button type="button" class="pieza__agregar" data-id="' + p.id + '" aria-haspopup="dialog"><span class="sr-only">Compra rápida de ' + n + '</span><span class="pieza__mas" aria-hidden="true">+</span></button>') +
      '</div>' +
      '<div class="pieza__pie"><div class="pieza__datos"><a class="pieza__nom" href="' + href + '"><span>' + n + '</span></a>' +
      '<p class="pieza__precio"><span class="sr-only">Precio </span>' + precioHTML(p) + '</p>' +
      (p.transf ? '<p class="pieza__transf">' + miles(p.transf) + ' por transferencia</p>' : '') + '</div>' +
      '</div>' + (ago ? '' : barra(p, n)) + '</li>';   /* la barra va después del pie: con el teclado, el foco pasa por el nombre (que la muestra) y recién ahí por los talles */
  }
  /* Fotos tardías: al cargar (o fallar) entran con un fundido; 'load' no burbuja: se captura */
  ['load', 'error'].forEach(function (t) { document.addEventListener(t, function (e) { if (e.target.matches && e.target.matches('.pieza__img[data-tarde]')) e.target.classList.add('cargada'); }, true); });
  /* Táctil: qué foto se ve (producto o modelo) marca los dos puntitos. Un solo observador. */
  var ver = window.IntersectionObserver && new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { var li = e.target.closest('.celda'); if (li) li.dataset.v = e.target.classList.contains('pieza__foto--mod') ? '1' : '0'; } });
  }, { threshold: 0.6 });
  function pintarGrilla(ul, ps, pri) {
    ul.innerHTML = ps.map(function (p, i) { return pieza(p, pri && i < 4); }).join('');
    if (ver) $$('.pieza__foto--mod', ul).forEach(function (s) { ver.observe(s); ver.observe(s.previousElementSibling); });
  }
  /* Entrada de las tarjetas (b4): las primeras 8 que se ven al cargar, escalonadas (--k × 60 ms); el CSS lo anima solo con movimiento permitido */
  function entrada(ul) {
    if (!movimiento.matches) return;
    var k = 0;
    $$('.celda', ul).forEach(function (li) {
      var r = li.getBoundingClientRect(); if (k >= 8 || r.top > innerHeight || r.bottom < 0) return;
      li.style.setProperty('--k', k++); li.classList.add('ent');
    });
  }
  $$('[data-grilla="home"]').forEach(function (g) {
    pintarGrilla(g, g.dataset.ids.split(',').map(prod).filter(Boolean));
    /* Mujer (no la fila fijada de borcegos): se revela al aparecer; hasta entonces las tarjetas esperan ocultas (el CSS lo respalda con .pre) */
    if (g.classList.contains('carril__riel') || !movimiento.matches || !window.IntersectionObserver) return;
    g.classList.add('pre');
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      $$('.celda', g).forEach(function (li, k) { li.style.setProperty('--k', k); li.classList.add('ent'); }); g.classList.remove('pre');
    }, { threshold: 0.15 });
    io.observe(g);
  });

  function pintar() { pintarN(); pintarBolsa(); }
  document.addEventListener('taw-bolsa', pintar);
  addEventListener('pageshow', function (e) { if (e.persisted) pintar(); });
  pintar();

  /* Compra: sin talle lo pide; con talle agrega y abre el carrito. o = { pieza, talle, msg, pedir, desde, antes } */
  function comprar(btn, o) {
    var t = $('[data-compra-t]', btn), rotulo = t.textContent;
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-busy') === 'true') return;
      var p = o.pieza(), tl = o.talle();
      if (!tl) { o.msg('ELEGÍ UN TALLE'); o.pedir(); return; }
      var en = B.leer().filter(function (x) { return x.id === p.id && x.talle === tl[0]; })[0];
      if (en && en.cant >= B.stockDe(p.id, tl[0])) { o.msg('Ya tenés todo el stock de este talle en el carrito.'); return; }
      o.msg('');
      cargarCarro();   /* los 650 ms de "Agregando…" tapan la descarga del panel */
      btn.setAttribute('aria-busy', 'true'); btn.classList.add('llena'); t.textContent = 'Agregando…';
      var desde = o.desde ? o.desde() : btn;
      setTimeout(function () {
        B.agregar(p.id, tl[0], 1);
        btn.removeAttribute('aria-busy'); btn.classList.remove('llena'); t.textContent = rotulo;
        if (o.antes) o.antes();
        cargarCarro(function () { if (T.abrirCarrito) T.abrirCarrito(desde); });
      }, movimiento.matches ? 650 : 150);
    });
  }

  var rapida = $('#rapida'), actual = null, talleSel = null;
  var msg = function (t) { poner($('[data-msg]', rapida), t); };
  function elegir(btn) {
    if (btn.getAttribute('aria-disabled') === 'true') { msg('Este talle no tiene stock.'); return; }
    $$('.talle', rapida).forEach(function (t) { t.setAttribute('aria-pressed', t === btn ? 'true' : 'false'); });
    talleSel = +btn.dataset.k; var s = stockDe(actual.talles[talleSel]);
    msg(s === Infinity ? '' : 'Stock de este talle: ' + s);
  }
  if (rapida) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('button.pieza__agregar'); if (!b) return;
      var p = prod(b.dataset.id); if (!p) return;
      actual = p; talleSel = null;
      $('[data-foto]', rapida).innerHTML = '<img src="' + url(p.fotos[0], 640) + '" srcset="' + set(p.fotos[0]) + '" sizes="200px" width="640" height="640" alt="' + esc(nom(p)) + ', foto de producto" decoding="async">';
      $('[data-nombre]', rapida).textContent = nom(p);
      $('[data-precio]', rapida).innerHTML = precioHTML(p);
      $('[data-compra-precio]', rapida).textContent = miles(p.precio);
      var tr = $('[data-transf]', rapida);
      tr.hidden = !p.transf; tr.textContent = p.transf ? 'Por transferencia ' + miles(p.transf) : '';
      $('[data-ver-ficha]', rapida).href = 'producto.html?p=' + p.id;
      var rot = rotulos(p);
      $('[data-talles]', rapida).innerHTML = p.talles.map(function (t, k) {
        var n = t[0] || 'Único', s = stockDe(t);
        return '<button type="button" class="talle" data-k="' + k + '" aria-pressed="false"' + (s ? '' : ' aria-disabled="true"') + ' aria-label="Talle ' + esc(n) + (s ? (s === Infinity ? '' : ', ' + s + ' disponibles') : ', sin stock') + '"><span class="talle__t">' + esc(rot[k]) + '</span></button>';
      }).join('');
      msg('');
      abrir(rapida, b);
      var libres = $$('.talle:not([aria-disabled])', rapida);
      if (libres.length === 1) elegir(libres[0]);
    });
    rapida.addEventListener('click', function (e) { var t = e.target.closest('.talle'); if (t) elegir(t); });
    comprar($('[data-agregar]', rapida), {
      pieza: function () { return actual; },
      talle: function () { return talleSel === null ? null : actual.talles[talleSel]; },
      msg: msg,
      pedir: function () { var p1 = $('.talle:not([aria-disabled])', rapida); if (p1) p1.focus(); },
      desde: function () { return origen; },
      antes: function () { rapida.close(); }
    });
  }

  /* b4: foto con modelo con mouse (al pasar el cursor o con el foco): se pide la primera vez, no antes. En táctil ya viene dentro de la tarjeta (se desliza). */
  function cargaAlt(e) {
    if (e.pointerType === 'touch') return;
    var li = e.target.closest && e.target.closest('.celda'); if (!li || li.dataset.alt) return;
    li.dataset.alt = '1';
    var p = prod(li.dataset.id), u = p && modelo(p), m = $('.pieza__media', li); if (!u || !m) return;
    var im = new Image(); im.className = 'pieza__alt'; im.alt = ''; im.width = 640; im.height = 800; im.decoding = 'async';
    im.onload = function () { im.classList.add('cargada'); }; im.src = u; m.insertBefore(im, m.firstChild);
  }
  ['pointerover', 'focusin'].forEach(function (ev) { document.addEventListener(ev, cargaAlt, { passive: true }); });

  /* b4: barra de talles de la tarjeta. Agregar suma al carrito (sin abrir el panel), el contador de la cabecera se actualiza y la barra avisa "Talle 38 agregado"
     (role="status"). Con el teclado: un solo tope de Tab por tarjeta y flechas entre talles. */
  var avisos = new WeakMap();
  function aviso(li, txt) {
    var s = $('.pieza__bar-t', li); if (!s) return;
    s.textContent = txt; li.classList.add('ok'); clearTimeout(avisos.get(li));
    avisos.set(li, setTimeout(function () { s.textContent = s.dataset.txt; li.classList.remove('ok'); }, 2400));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pieza__t'); if (!b) return;
    var li = b.closest('.pieza'), p = li && prod(li.dataset.id); if (!p) return;
    var t = p.talles[+b.dataset.k], r = rotulos(p)[+b.dataset.k], num = !!tok(t[0]) || /^[0-9]{2}\//.test(t[0]);
    if (b.getAttribute('aria-disabled') === 'true') { aviso(li, 'Sin stock en el ' + (num ? 'talle ' : '') + r); return; }
    if (B.agregar(p.id, t[0], 1)) aviso(li, p.talles.length === 1 ? 'Agregado al carrito' : (num ? 'Talle ' : '') + r + ' agregado'); else aviso(li, 'No se pudo agregar');
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.pieza__t'); if (!b || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
    var bs = $$('.pieza__t', b.closest('.pieza__bar')), i = bs.indexOf(b);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : Math.max(0, Math.min(bs.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
    e.preventDefault(); bs.forEach(function (x) { x.tabIndex = -1; }); bs[i].tabIndex = 0; bs[i].focus();
  });
  T.modelo = modelo;
  T.url = url; T.set = set; T.prod = prod; T.nom = nom; T.precioHTML = precioHTML; T.rotulos = rotulos; T.stockDe = stockDe;
  T.pintarGrilla = pintarGrilla; T.comprar = comprar; T.pieza = pieza; T.entrada = entrada;
})();
