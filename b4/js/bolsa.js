/* Carrito compartido (window.TAW_BOLSA; evento 'taw-bolsa'), en sessionStorage. Reglas de Lara Casa [OBSERVADO: captura-cliente.md 3.2 y 3.5, 2026-12-09]: envío gratis desde $250.000;
   cuotas sin interés: 3 desde $89.990, 6 desde $149.990 y 12 desde $400.000 (tarjeta de crédito por Mercado Pago); 20% por transferencia (`transf`). */
(function () {
  'use strict';
  var CLAVE = 'taw-bolsa';
  var UMBRAL_ENVIO = 250000, UMBRAL_CUOTAS = 89990, CUOTAS = 3;
  var TRAMOS = [[400000, 12], [149990, 6], [89990, 3]];   // [desde, cuotas]
  function nCuotas(monto) { for (var i = 0; i < TRAMOS.length; i++) if (monto >= TRAMOS[i][0]) return TRAMOS[i][1]; return 0; }
  var TAM = [480, 640, 1024];
  var memoria = null, ultima = null;   // ultima: { id, talle } de la última pieza agregada en esta página (la usa el panel para marcar "AGREGADO")

  function piezas() { return (window.TAW_DATOS && window.TAW_DATOS.productos) || []; }
  function pieza(id) {
    id = String(id);
    var l = piezas();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === id) return l[i];
    return null;
  }
  // Stock de un talle: [nombre, stock, disponible]; con stock desconocido (null) se usa la disponibilidad y un tope de 99.
  function stockDe(p, talle) {
    if (!p) return 0;
    for (var i = 0; i < p.talles.length; i++) {
      var t = p.talles[i];
      if (t[0] === talle) return t[1] === null ? (t[2] ? 99 : 0) : t[1];
    }
    return 0;
  }
  function buscar(lista, id, talle) {
    for (var i = 0; i < lista.length; i++) if (lista[i].id === String(id) && lista[i].talle === talle) return lista[i];
    return null;
  }
  function leerCrudo() {
    try {
      var s = sessionStorage.getItem(CLAVE);
      if (s) { var j = JSON.parse(s); if (Array.isArray(j)) return j; }
    } catch (e) { /* sin sessionStorage */ }
    return memoria || [];
  }
  function guardar(lista) {
    memoria = lista;
    try { sessionStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) { /* queda en memoria */ }
    document.dispatchEvent(new CustomEvent('taw-bolsa', { detail: lista }));
  }
  // La lista limpia: solo piezas y talles que existen, con la cantidad dentro del stock.
  function leer() {
    var out = [], crudo = leerCrudo();
    for (var i = 0; i < crudo.length; i++) {
      var it = crudo[i], p = pieza(it.id), max = stockDe(p, it.talle);
      if (!p || !max) continue;
      out.push({ id: String(it.id), talle: it.talle, cant: Math.max(1, Math.min(max, parseInt(it.cant, 10) || 1)) });
    }
    return out;
  }
  function agregar(id, talle, cant) {
    cant = parseInt(cant, 10) || 1;
    var p = pieza(id), max = stockDe(p, talle);
    if (!p || !max) return false;
    var lista = leer(), f = buscar(lista, id, talle);
    if (f) f.cant = Math.min(max, f.cant + cant); else lista.push({ id: String(id), talle: talle, cant: Math.min(max, cant) });
    ultima = { id: String(id), talle: talle };
    guardar(lista);
    return true;
  }
  function cambiar(id, talle, cant) {
    cant = parseInt(cant, 10);
    if (!(cant > 0)) return quitar(id, talle);
    var lista = leer(), f = buscar(lista, id, talle);
    if (!f) return false;
    f.cant = Math.min(stockDe(pieza(id), talle), cant);
    guardar(lista);
    return true;
  }
  function quitar(id, talle) {
    var lista = leer(), n = [];
    for (var i = 0; i < lista.length; i++) if (!(lista[i].id === String(id) && lista[i].talle === talle)) n.push(lista[i]);
    guardar(n);
    return true;
  }
  function vaciar() { guardar([]); }

  function totales() {
    var items = leer(), unidades = 0, subtotal = 0, subTransf = 0;
    var det = items.map(function (it) {
      var p = pieza(it.id), linea = p.precio * it.cant, lineaT = (p.transf != null ? p.transf : p.precio) * it.cant;
      unidades += it.cant; subtotal += linea; subTransf += lineaT;
      return { id: it.id, talle: it.talle, cant: it.cant, pieza: p, nombre: p.nombre, precio: p.precio, antes: p.antes, transf: p.transf, stock: stockDe(p, it.talle), total: linea };
    });
    return {
      unidades: unidades, subtotal: subtotal, subtotalTransferencia: subTransf,
      envioGratisFalta: Math.max(0, UMBRAL_ENVIO - subtotal),
      cuotas: nCuotas(subtotal) ? { n: nCuotas(subtotal), valor: Math.round(subtotal / nCuotas(subtotal)) } : null,
      items: det
    };
  }
  // Dirección de la foto n-ésima (0 = principal) de una pieza, en el ancho pedido (480, 640 o 1024).
  function foto(p, n, ancho) {
    var D = window.TAW_DATOS, f = p && p.fotos && p.fotos[n || 0];
    if (!f) return '';
    var s = f.s || TAM, t = s.indexOf(ancho) >= 0 ? ancho : s[s.length - 1];
    return t ? D.cdn + f.b + (D.sinExt ? D.sufijos[t] : D.sufijos[t] + '.' + (f.e || 'webp')) : '';
  }
  function pesos(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }

  // ?demo=1: si el carrito está vacío, carga dos piezas reales para mostrar el recorrido sin armarlo.
  function demo() {
    if (leer().length) return;
    var l = piezas(), usadas = 0;
    for (var i = 0; i < l.length && usadas < 2; i++) {
      for (var j = 0; j < l[i].talles.length; j++) {
        if (stockDe(l[i], l[i].talles[j][0]) > 0) { agregar(l[i].id, l[i].talles[j][0], 1); usadas++; break; }
      }
    }
  }

  window.TAW_BOLSA = { ultimaAgregada: function () { return ultima; }, olvidarUltima: function () { ultima = null; }, leer: leer, agregar: agregar, cambiar: cambiar, quitar: quitar, vaciar: vaciar, totales: totales, foto: foto, pesos: pesos, stockDe: function (id, talle) { return stockDe(pieza(id), talle); }, umbrales: { envio: UMBRAL_ENVIO, cuotas: UMBRAL_CUOTAS, nCuotas: CUOTAS, nCuotasDe: nCuotas } };
  try { if (/[?&]demo=1\b/.test(location.search) && /(carrito|checkout)\.html$/.test(location.pathname)) demo(); } catch (e) { /* sin location */ }
})();
