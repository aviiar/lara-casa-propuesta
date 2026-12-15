/* Scroll a la mitad de velocidad en la home (b4, 2026-12-15, pedido de Nacho: "que el scroll de la home vaya más despacio, a la mitad de velocidad").
   Solo con rueda de mouse o trackpad, en compu (hover y puntero fino). En celular y tablet el dedo manda: no se toca.
   No corre con movimiento reducido. El teclado (flechas, espacio, Re Pág), la barra de scroll y los enlaces internos siguen como el navegador los trae.
   Cada giro de la rueda mueve la mitad y llega suave (interpolación por cuadro). Con un panel abierto (<dialog>), dentro de algo que tiene
   scroll propio, con Ctrl (zoom) o con giro de costado, no interviene. */
(function () {
  'use strict';
  if (!window.matchMedia || !window.requestAnimationFrame) return;
  var fino = matchMedia('(hover: hover) and (pointer: fine)');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  var FACTOR = 0.5;      /* mitad de velocidad */
  var SUAVE = 0.12;      /* cuánto se acerca al destino en cada cuadro */
  var destino = scrollY, actual = scrollY, andando = false;

  function maximo() { return document.documentElement.scrollHeight - innerHeight; }

  function conScrollPropio(el, dy) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      var cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
    }
    return false;
  }

  function cuadro() {
    var dif = destino - actual;
    if (Math.abs(dif) < 0.5) { actual = destino; scrollTo({ top: actual, behavior: "instant" }); andando = false; return; }
    actual += dif * SUAVE;
    scrollTo({ top: actual, behavior: "instant" });
    requestAnimationFrame(cuadro);
  }

  addEventListener('wheel', function (e) {
    if (!fino.matches || quieto.matches || e.ctrlKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector('dialog[open]')) return;
    if (conScrollPropio(e.target, e.deltaY)) return;
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    e.preventDefault();
    if (!andando) { actual = scrollY; destino = scrollY; }
    destino = Math.max(0, Math.min(maximo(), destino + dy * FACTOR));
    if (!andando) { andando = true; requestAnimationFrame(cuadro); }
  }, { passive: false });

  /* Si se mueve con el teclado, la barra o un enlace, se toma esa posición como punto de partida */
  addEventListener('scroll', function () { if (!andando) { actual = scrollY; destino = scrollY; } }, { passive: true });
})();
