/* Lara Casa · propuesta b2: la ficha (producto.html?p=<id>). Lógica de la D6 (ficha.js) adaptada: talles 35 a 45 y pares, galería de galerias.js, descripción real en #descripciones.
   El HTML trae armada la BOTA FIRENZE (la pieza por defecto), con su galería y sus fotos: si llega otra pieza se rearma. La foto principal va en el HTML, sin esperar al JS. */
(function () {
  'use strict';
  var T = window.TAW_D3, D = window.TAW_DATOS, B = window.TAW_BOLSA, G = window.TAW_GALERIAS;
  if (!T || !D || !B) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DEFECTO = '9096753971413', esc = T.esc, miles = T.miles;
  var id = (new URLSearchParams(location.search).get('p') || DEFECTO);
  var p = T.prod(id) || T.prod(DEFECTO);
  var CATS = { BOTAS: 'Botas', BORCEGOS: 'Borcegos', SANDALIAS: 'Sandalias', OJOTAS: 'Ojotas', TEXANAS: 'Texanas', SUECOS: 'Suecos', ACCESORIOS: 'Accesorios' };
  var CALCE = { '9096753971413': 'CALCE: Calza chico. Te recomendamos pedir un talle más del que usás habitualmente.' };   /* [OBSERVADO: laracasa.com/products/bota-firenze, 2026-12-15: 'Calza chico' y horma chica; antes decía 'fiel al talle', captura-cliente 3.5]: la tienda solo publica el calce de la Firenze */
  var FIRENZE_DET = 'Altura de taco: 11 cm. Altura de caña: 40 cm. Material: cuero vacuno, forrería sintética. Cuidados: paño, jabón neutro y crema para cuero.';
  var talleSel = null;

  /* ---------- Galería ---------- */
  function fotos() { return (G && G.fotos[p.id]) || []; }
  function gal() {
    var fs = fotos(), n = fs.length, lista = $('[data-gal-lista]'), min = $('[data-gal-min]');
    if (p.id !== DEFECTO && n) {
      var src = function (f, w) { return G.cdn + f[0] + '?width=' + w; };
      lista.innerHTML = fs.map(function (f, k) {
        var obj = f[1] / f[2] > 0.9;
        return '<li class="gal__li' + (obj ? ' gal__li--obj' : '') + '"><img src="' + src(f, 1024) + '" srcset="' + src(f, 640) + ' 640w, ' + src(f, 1024) + ' 1024w, ' + src(f, 1400) + ' 1400w" sizes="(min-width: 900px) 48vw, 100vw" width="' + f[1] + '" height="' + f[2] + '" alt="' + esc(T.nom(p)) + ', foto ' + (k + 1) + ' de ' + n + '"' + (k ? ' loading="lazy"' : ' fetchpriority="high"') + ' decoding="async"></li>';
      }).join('');
      min.innerHTML = fs.map(function (f, k) {
        return '<li><button type="button" class="' + (f[1] / f[2] > 0.9 ? 'obj' : '') + '" data-k="' + k + '" aria-label="Ver la foto ' + (k + 1) + ' de ' + n + '"' + (k ? '' : ' aria-current="true"') + '><img src="' + src(f, 160) + '" width="72" height="90" alt="" loading="lazy" decoding="async"></button></li>';
      }).join('');
    }
    var items = $$('.gal__li', lista), cont = $('[data-gal-n]'), act = 0;
    var marcar = function (k) {
      act = k; if (cont) cont.textContent = (k + 1) + ' / ' + items.length;
      $$('button', min).forEach(function (b, j) { if (j === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    marcar(0);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) marcar(items.indexOf(e.target)); }); }, { root: lista, threshold: 0.6 });
      items.forEach(function (li) { io.observe(li); });
    }
    min.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      lista.scrollTo({ left: items[+b.dataset.k].offsetLeft, behavior: T.movimiento.matches ? 'smooth' : 'auto' });
    });
    lista.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var k = Math.max(0, Math.min(items.length - 1, act + d)); lista.scrollTo({ left: items[k].offsetLeft, behavior: T.movimiento.matches ? 'smooth' : 'auto' }); e.preventDefault();
    });
  }

  /* ---------- Textos y precio ---------- */
  var nombre = T.nom(p);
  document.title = nombre + ' | Lara Casa';
  $$('[data-nom]').forEach(function (e) { e.textContent = nombre; });
  $('[data-cat]').textContent = (CATS[p.cat] || p.cat || '') + (p.g ? ' · ' + (p.g === 'MUJER' ? 'Mujer' : 'Hombre') : '');
  $('[data-precio]').innerHTML = T.precioHTML(p);
  var tr = $('[data-transf]'); tr.hidden = !p.transf; if (p.transf) tr.textContent = 'Por transferencia: ' + miles(p.transf) + ' (20% off)';
  var cu = T.cuotas(p.precio);
  $('[data-cuotas]').textContent = cu ? cu + ', con tarjeta de crédito por Mercado Pago.' : 'Cuotas sin interés con tarjeta de crédito por Mercado Pago: 3 desde $89.990, 6 desde $149.990 y 12 desde $400.000.';
  var cl = $('[data-calce]'); cl.hidden = !CALCE[p.id]; cl.textContent = CALCE[p.id] || '';
  var mc = $('[data-miga-cat]'); if (p.cat) { mc.textContent = CATS[p.cat] || p.cat; mc.href = 'coleccion.html?cat=' + encodeURIComponent(p.cat); } else mc.closest('li').hidden = true;
  $('[data-miga-actual]').textContent = nombre;
  var d = $('#descripciones'), dd = d && d.content.querySelector('[data-id="' + p.id + '"]'), det = $('[data-det]');
  if (dd) det.innerHTML = '<p>' + esc(dd.textContent.trim()).replace(/\n+/g, '</p><p>') + '</p>';
  else if (p.id === DEFECTO) det.innerHTML = '<p>' + FIRENZE_DET + ' <span class="falta">[OBSERVADO: laracasa.com, 2026-12-09]</span></p><p class="falta">[FALTA DATO: suela, plantilla y ajuste, a transcribir de la ficha real]</p>';
  else det.innerHTML = '<p class="falta">[FALTA DATO: descripción de la ficha real de esta pieza]</p>';

  /* ---------- Talles ---------- */
  var libres = function () { return p.talles.filter(function (t) { return T.stockDe(t) > 0; }); };
  var rot = T.rotulos(p), box = $('[data-talles]'), msg = $('[data-msg]'), compra = $('[data-comprar]'), avisar = $('[data-avisar]'), form = $('[data-aviso]'), sel = $('[data-selector]');
  var num = p.talles.some(function (t) { return /\d/.test(t[0]); });   /* accesorios: opciones por nombre, sin talle ni guía */
  if (!num) { $('#t-talle').textContent = 'Opción'; $('[data-talles]').classList.add('talles--op'); var gt = $('.ficha__rot a'); if (gt) gt.hidden = true; }
  var todos = !libres().length;
  sel.hidden = todos; compra.hidden = todos; avisar.hidden = !todos;
  box.innerHTML = p.talles.map(function (t, k) {
    var n = t[0] || 'Único', s = T.stockDe(t);
    return '<button type="button" class="talle" data-k="' + k + '" aria-pressed="false"' + (s ? '' : ' data-ago="1"') + ' aria-label="' + (num ? 'Talle ' : 'Opción ') + esc(n) + (s ? ', disponible' : ', agotado. Tocá para pedir aviso') + '">' + esc(rot[k]) + '</button>';
  }).join('');
  function elegir(b) {
    $$('.talle', box).forEach(function (t) { t.setAttribute('aria-pressed', t === b ? 'true' : 'false'); });
    talleSel = +b.dataset.k;
    var ago = b.hasAttribute('data-ago');
    compra.hidden = ago; avisar.hidden = !ago; form.hidden = true;
    T.poner(msg, ago ? (num ? 'El talle ' : 'La opción ') + (p.talles[talleSel][0]) + ' está agotada.' : '');
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('.talle'); if (b) elegir(b); });
  avisar.addEventListener('click', function () { form.hidden = false; $('input', form).focus(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('input', form).value.trim(), m = $('[data-aviso-msg]', form), n = talleSel === null ? '' : ' ' + p.talles[talleSel][0];
    m.textContent = !v ? 'Escribí tu email.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? 'Revisá el email: falta el @ o el dominio.' : 'Listo. Si vuelve el talle' + n + ', te escribimos al email que dejaste. Esto es una muestra: no envía nada.';
  });
  T.comprar(compra, {
    pieza: function () { return p; },
    talle: function () { return talleSel === null || $('.talle[data-ago][aria-pressed="true"]', box) ? null : p.talles[talleSel]; },
    msg: function (t) { T.poner(msg, t); },
    pedir: function () { var f = $('.talle:not([data-ago])', box); if (f) f.focus(); },
    desde: function () { return compra; }
  });

  /* ---------- También te puede gustar: cuatro de la misma categoría ---------- */
  var rel = D.productos.filter(function (x) { return x.id !== p.id && x.cat === p.cat; });
  D.productos.forEach(function (x) { if (rel.length < 4 && x.id !== p.id && rel.indexOf(x) < 0 && x.g === p.g) rel.push(x); });
  D.productos.forEach(function (x) { if (rel.length < 4 && x.id !== p.id && rel.indexOf(x) < 0) rel.push(x); });
  T.sizes = '(min-width: 900px) 25vw, 50vw';
  T.pintarGrilla($('[data-rel]'), rel.slice(0, 4), false);

  gal();

  /* Celular: botón de compra fijo abajo. Aparece y se va solo con CSS (animation-timeline: cuando el botón real queda arriba de la pantalla y hasta que llega el pie);
     acá solo hace lo mismo que el real (click() sobre el que esté a la vista: comprar, o avisar si el talle está agotado) y copia el rótulo y el precio. */
  var fija = $('[data-fija]');
  if (fija) {
    var rotulo = function () { $('[data-fija-t]', fija).textContent = avisar.hidden ? 'Agregar al carrito' : 'Avisame cuando haya'; $('[data-fija-p]', fija).textContent = avisar.hidden ? miles(p.precio) : ''; };
    fija.addEventListener('focusin', function () { if (fija.getBoundingClientRect().bottom > innerHeight) scrollBy(0, 80); });   // Tab llega con la barra a medio entrar: se baja un poco para que entre entera
    $('[data-fija-b]', fija).addEventListener('click', function () { (avisar.hidden ? compra : avisar).click(); });
    box.addEventListener('click', rotulo); rotulo();
  }
})();
