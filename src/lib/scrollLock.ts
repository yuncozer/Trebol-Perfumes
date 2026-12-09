/**
 * Bloqueo del scroll de la página con contador: varias capas (modal, carrito,
 * menú…) pueden pedirlo a la vez sin que una lo libere mientras otra sigue abierta.
 */
let locks = 0;

export function lockScroll() {
  locks++;
  document.body.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) document.body.style.overflow = "";
  };
}
