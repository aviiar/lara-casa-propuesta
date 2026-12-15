/* Lara Casa · propuesta b2: el carrito en página (carrito.html). Lógica de la D6 (carrito.js): usa las filas y el resumen de carro.js (T.filas) y el estado de bolsa.js.
   La misma información que el panel: filas, subtotal, envío gratis, transferencia, cuotas y FINALIZAR COMPRA (a proximamente.html). ?demo=1 carga dos piezas reales (bolsa.js). */
(function () {
  'use strict';
  var T = window.TAW_D3, B = window.TAW_BOLSA;
  if (!T || !B || !T.filas) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var F = T.filas, raiz = $('[data-carp]'), lista = $('[data-lista]', raiz), lleno = $('[data-lleno]', raiz), vacio = $('[data-vacio]', raiz), estado = $('[data-estado]', raiz), cuenta = $('[data-cuenta]', raiz);
  var vacioAntes = null;
  function pintar() {
    var t = B.totales(), n = t.unidades;
    lleno.hidden = n === 0; vacio.hidden = n > 0;
    cuenta.textContent = n ? '(' + n + ')' : '';
    F.pintarLista(lista, t, null);
    if (n) F.resumen(raiz, t);
    if ((n === 0) !== vacioAntes) F.mirar($('[data-mira]', raiz), 4);
    vacioAntes = n === 0;
  }
  F.manejar(lista, estado, function () { return $('.cta', vacio); });
  document.addEventListener('taw-bolsa', pintar);
  addEventListener('pageshow', function (e) { if (e.persisted) pintar(); });
  pintar();
})();
