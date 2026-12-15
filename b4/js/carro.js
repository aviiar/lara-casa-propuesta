/* Lara Casa · propuesta b2 (Pasarela, tienda completa): CARRITO: filas y panel lateral. Solo usa TAW_BOLSA. Lo pide b1.js al usarlo (con css/carro-panel.css; RP-01); carrito.html lo trae con su <script>. */
(function () {
  'use strict';
  var T = window.TAW_D3, B = window.TAW_BOLSA, D = window.TAW_DATOS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  if (!T || !B || !T.nom) return;
  var esc = T.esc, miles = T.miles, poner = T.poner, movimiento = T.movimiento;
  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  var FIN_TXT = 'Ya tenés todo el stock de este talle en el carrito.';
  /* Seguí mirando: la selección de la home de b2 (tres de mujer y tres de hombre), sin las que ya están en el carrito */
  var IDS = ['9096753971413', '9340868559061', '9340818358485', '8397061783765', '8397028229333', '9387791319253'];

  /* Aviso para lectores: se vacía y se reescribe para repetir el texto */
  function anunciar(el, txt) { if (!el) return; el.textContent = ''; setTimeout(function () { el.textContent = txt; }, 60); }

  /* ---------- Fila de pieza ---------- */
  function crear(x) {
    /* DC-09: una variante "Color / Talle" ya dice qué es: solo un talle suelto lleva el rótulo "Talle" */
    var li = document.createElement('li'), nm = esc(T.nom(x.pieza)), tl = esc(x.talle || 'Único'), href = 'producto.html?p=' + x.id, rt = tl.indexOf(' / ') < 0 ? 'Talle ' : '';
    li.className = 'fila'; li.dataset.id = x.id; li.dataset.talle = x.talle;
    li.innerHTML = '<a class="fila__foto" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + B.foto(x.pieza, 0, 480) + '" width="96" height="96" alt="" decoding="async"></a>' +
      '<div class="fila__info"><p class="fila__et"><span data-i></span><span class="fila__ag" data-ag hidden>Agregado</span></p>' +
      '<a class="fila__nom" href="' + href + '">' + nm + '</a>' +
      '<p class="fila__precio"><span class="sr-only">Total de la fila </span><span data-t></span></p>' +
      '<p class="fila__talle"><span class="fila__o" aria-hidden="true"></span>' + rt + tl + '</p>' +
      '<div class="pild" role="group" aria-label="Cantidad de ' + nm + ', ' + rt.toLowerCase() + tl + '"><button type="button" class="pild__b" data-m aria-label="Restar una unidad"><span aria-hidden="true">&minus;</span></button><output class="pild__n" data-c></output><button type="button" class="pild__b" data-p aria-label="Sumar una unidad"><span aria-hidden="true">+</span></button></div>' +
      '<button type="button" class="fila__q" data-q aria-label="Quitar ' + nm + ', ' + rt.toLowerCase() + tl + '">Quitar</button></div>';
    return li;
  }
  function actualizar(li, x, i, agregado) {
    poner($('[data-i]', li), dos(i + 1));
    var ag = $('[data-ag]', li); ag.hidden = !agregado;
    poner($('[data-c]', li), String(x.cant));
    poner($('[data-t]', li), miles(x.total));
    $('[data-m]', li).setAttribute('aria-disabled', x.cant <= 1 ? 'true' : 'false');
    $('[data-p]', li).setAttribute('aria-disabled', x.cant >= x.stock ? 'true' : 'false');
    li.style.setProperty('--k', i);
  }
  /* Pinta la lista sin rearmarla: actualiza, crea y saca filas */
  function pintarLista(ul, t, ag) {
    var viejas = {};
    $$('.fila', ul).forEach(function (li) { viejas[li.dataset.id + '|' + li.dataset.talle] = li; });
    t.items.forEach(function (x, i) {
      var k = x.id + '|' + x.talle, li = viejas[k];
      if (!li) li = crear(x); else delete viejas[k];
      if (ul.children[i] !== li) ul.insertBefore(li, ul.children[i] || null);
      actualizar(li, x, i, !!ag && ag.id === x.id && ag.talle === x.talle);
    });
    Object.keys(viejas).forEach(function (k) { viejas[k].remove(); });
  }
  /* Quitar: la fila sale (300 ms) y recién después se quita; el foco pasa a la siguiente */
  function quitar(li, ul, alVaciar) {
    if (li.dataset.sale) return;
    li.dataset.sale = '1';
    var idx = $$('.fila', ul).indexOf(li), hecho = false;
    function hacer() {
      if (hecho) return; hecho = true;
      B.quitar(li.dataset.id, li.dataset.talle);
      var res = $$('.fila', ul), sig = res[Math.min(idx, res.length - 1)], f = sig ? $('[data-q]', sig) : alVaciar();
      if (f) f.focus();
    }
    if (movimiento.matches && li.animate) {
      li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = hacer;
      setTimeout(hacer, 450);
    } else hacer();
  }
  /* Clics: + y − (tope: stock del talle) y QUITAR */
  function manejar(ul, estado, alVaciar) {
    ul.addEventListener('click', function (e) {
      var li = e.target.closest('.fila'), b = e.target.closest('button'); if (!li || !b) return;
      var id = li.dataset.id, talle = li.dataset.talle, it = B.leer().filter(function (x) { return x.id === id && x.talle === talle; })[0];
      if (!it) return;
      if (b.hasAttribute('data-q')) quitar(li, ul, alVaciar);
      else if (b.hasAttribute('data-p')) {
        if (it.cant >= B.stockDe(id, talle)) { anunciar(estado, FIN_TXT); return; }
        B.cambiar(id, talle, it.cant + 1);
      } else if (b.hasAttribute('data-m') && it.cant > 1) B.cambiar(id, talle, it.cant - 1);
    });
  }
  /* Resumen: subtotal, envío gratis, transferencia, cuotas */
  function resumen(raiz, t) {
    poner($('[data-subtotal]', raiz), miles(t.subtotal));
    var gratis = t.envioGratisFalta === 0;
    poner($('[data-envio]', raiz), gratis ? 'Envío gratis' : 'Faltan ' + miles(t.envioGratisFalta) + ' para el envío gratis');
    $('[data-barra]', raiz).style.transform = 'scaleX(' + Math.min(1, t.subtotal / B.umbrales.envio) + ')';
    var tr = $('[data-transf]', raiz), conT = t.subtotalTransferencia < t.subtotal;
    tr.hidden = !conT; if (conT) poner(tr, 'Pagando por transferencia ' + miles(t.subtotalTransferencia));
    var cu = $('[data-cuotas]', raiz);
    if (cu) { cu.hidden = !t.cuotas; if (t.cuotas) poner($('[data-cuotas-t]', cu), t.cuotas.n + ' cuotas sin interés de ' + miles(t.cuotas.valor)); }
    $('[data-nota]', raiz).hidden = gratis;
  }
  /* Seguí mirando: n piezas que no están en el carrito */
  function mirar(ul, n) {
    if (!ul || !D) return;
    var en = B.leer().map(function (x) { return x.id; }), out = [];
    IDS.concat(D.productos.map(function (p) { return p.id; })).forEach(function (id) {
      var p = T.prod(id); if (p && out.length < n && out.indexOf(p) < 0 && en.indexOf(id) < 0) out.push(p);
    });
    T.pintarGrilla(ul, out, false);
  }
  T.filas = { pintarLista: pintarLista, manejar: manejar, resumen: resumen, mirar: mirar, anunciar: anunciar, dos: dos };

  /* ---------- Panel lateral ---------- */
  var panel = $('#carrito');
  if (!panel) return;
  var lista = $('[data-lista]', panel), estado = $('[data-estado]', panel), vacioBloque = $('[data-vacio]', panel);
  var gn = $('[data-gn]', panel), gu = null, sr = $('[data-sr]', panel), opener = null, eraVacio = null;

  function pintarPanel() {
    var t = B.totales(), n = t.unidades, abierto = panel.open;
    panel.classList.toggle('carr--vacio', n === 0);
    $('[data-lleno]', panel).hidden = n === 0; vacioBloque.hidden = n > 0; $('[data-pie]', panel).hidden = n === 0;
    poner(gn, String(n)); if (gu) poner(gu, '');
    sr.textContent = n ? n + (n === 1 ? ' pieza' : ' piezas') + ' en el carrito, subtotal ' + miles(t.subtotal) + '.' : 'El carrito está vacío.';
    pintarLista(lista, t, abierto ? B.ultimaAgregada() : null);
    if (n) resumen(panel, t);
    if (n === 0 && eraVacio !== true) mirar($('[data-mira]', panel), 4);
    eraVacio = n === 0;
  }
  /* RP-01: el CSS del panel (filas y panel) lo pide b1.js junto con este archivo; si la página no lo trajo, se pide recién al abrir el panel, que espera a que entren los dos
     para no abrirse sin estilo; con la red caída no se abre (RC-04) y el próximo toque vuelve a pedirlos */
  function hoja(h) {
    var l = $('link[href$="' + h + '"]');
    if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/' + h; document.head.appendChild(l); }
    return l;
  }
  function conCss(f) {
    var n = 0;
    ['carro-filas.css', 'carro-panel.css'].forEach(function (h) {
      var l = hoja(h);
      if (l.sheet) return;
      n++;
      l.addEventListener('load', function () { if (!--n) f(); }, { once: true });
      l.addEventListener('error', function () { l.remove(); }, { once: true });
    });
    if (!n) f();
  }
  function abrirCarrito(desde) {
    opener = desde && document.contains(desde) ? desde : document.activeElement;
    pintarPanel();
    conCss(function () { if (!panel.open) panel.showModal(); pintarPanel(); });
  }
  T.abrirCarrito = abrirCarrito;
  /* Al cerrar el foco vuelve a quien abrió y se borra la marca AGREGADO */
  panel.addEventListener('close', function () {
    B.olvidarUltima(); pintarPanel();
    var o = opener && document.contains(opener) && opener.offsetParent !== null ? opener : $('[data-bolsa]');
    if (o) o.focus();
  });
  panel.addEventListener('click', function (e) { if (e.target === panel) panel.close(); });
  $$('[data-cerrar]', panel).forEach(function (b) { b.addEventListener('click', function () { panel.close(); }); });
  $$('[data-abrir="carrito"]').forEach(function (b) { b.addEventListener('click', function () { B.olvidarUltima(); abrirCarrito(b); }); });
  manejar(lista, estado, function () { return $('.cta', vacioBloque); });
  document.addEventListener('taw-bolsa', pintarPanel);
  addEventListener('pageshow', function (e) { if (e.persisted) pintarPanel(); });
  pintarPanel();
})();
