"use client";

import { useEffect, useRef } from "react";

/** Activa las animaciones de <Aparecer>: marca cada bloque como visible cuando entra en pantalla. */
export function Revelar() {
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add("revelar-listo");
    const bloques = document.querySelectorAll<HTMLElement>(".aparecer");
    if (!("IntersectionObserver" in window)) {
      bloques.forEach((b) => b.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          obs.unobserve(e.target);
        }
      }
    }, { rootMargin: "0px 0px -60px 0px" });
    bloques.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);
  return null;
}

/**
 * Tarjeta de vidrio: se inclina un poco hacia el mouse y un brillo sigue al cursor por el borde y el fondo.
 * En pantallas táctiles, o si se pidió reducir el movimiento, no se inclina.
 */
export function Tarjeta({ children, className = "", destacada = false }: {
  children: React.ReactNode; className?: string; destacada?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const mover = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--x", `${x * 100}%`);
    el.style.setProperty("--y", `${y * 100}%`);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg)`;
    }
  };
  const salir = () => { if (ref.current) ref.current.style.transform = ""; };

  return (
    <div ref={ref} onPointerMove={mover} onPointerLeave={salir}
      className={`tarjeta ${destacada ? "tarjeta-destacada" : ""} ${className}`}>
      {children}
    </div>
  );
}
