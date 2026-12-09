"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Efectos ligados al scroll, para toda la página:
 *
 * 1. Scroll suave con Lenis (solo con mouse o trackpad; en pantallas táctiles queda el scroll nativo).
 * 2. Pone en cada elemento con `data-progreso` la variable CSS `--p` (de 0 a 1) según el scroll:
 *    - "salida":    0 con el elemento arriba de la pantalla, 1 cuando ya salió por arriba.
 *    - "recorrido": avanza mientras el elemento pasa por el centro de la pantalla.
 *    Sin JavaScript, o si se pidió reducir el movimiento, --p no se pone y el CSS usa su valor por defecto:
 *    0 en la portada (todo en su sitio) y 1 en la línea de tiempo (todos los pasos encendidos).
 */
export function Movimiento() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = window.matchMedia("(pointer: fine)").matches
      ? new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 }) // las anclas respetan el scroll-padding-top de globals.css
      : null;

    const elementos = Array.from(document.querySelectorAll<HTMLElement>("[data-progreso]"));
    let pendiente = false;
    const actualizar = () => {
      pendiente = false;
      const vh = window.innerHeight;
      for (const el of elementos) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue; // lejos de la pantalla: no hace falta
        const p = el.dataset.progreso === "salida"
          ? -r.top / r.height
          : (vh * 0.78 - r.top) / Math.max(r.height, vh * 0.4);
        el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      }
    };
    const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } };
    actualizar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      lenis?.destroy();
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, []);
  return null;
}
