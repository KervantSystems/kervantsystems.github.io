"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";

// three.js se descarga aparte y solo en el navegador, después de que la página ya se ve
const Escena = dynamic(() => import("./Escena"), { ssr: false });

function puedeUsar3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  // Celulares de gama baja: la imagen fija se ve casi igual y no traba la página al cargar.
  // Solo Chrome/Android informa la memoria; Safari (iPhone) no la informa y sus equipos son potentes.
  const tactil = window.matchMedia("(pointer: coarse)").matches;
  if (tactil && nav.deviceMemory !== undefined && (nav.deviceMemory < 4 || navigator.hardwareConcurrency < 6)) return false;
  // Verificación liviana: crear un contexto de prueba obligaría a iniciar la GPU antes de tiempo.
  // Si al final WebGL falla, <SinFallos> deja la imagen fija.
  return typeof WebGL2RenderingContext !== "undefined";
}

/** Si la escena 3D falla (por ejemplo, WebGL bloqueado), no muestra nada y queda la imagen fija. */
class SinFallos extends Component<{ children: React.ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() { return { fallo: true }; }
  render() { return this.state.fallo ? null : this.props.children; }
}

/**
 * Globo de la portada. Siempre muestra la imagen fija (globo.svg); encima carga la escena 3D
 * cuando el navegador la soporta, y la pausa cuando sale de la pantalla.
 */
export default function GloboPortada() {
  const contenedor = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<number[] | null>(null);
  const [movil, setMovil] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lista, setLista] = useState(false);

  useEffect(() => {
    if (!puedeUsar3D()) return;
    setMovil(window.matchMedia("(max-width: 767px), (pointer: coarse)").matches);
    const control = new AbortController();
    const cargar = () => {
      fetch("/globo/tierra.json", { signal: control.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => Array.isArray(d) && setCoords(d))
        .catch(() => {});
    };
    // El 3D es lo más pesado de la página: se carga cuando ya terminó de cargar todo lo demás
    // y el navegador está desocupado, para no frenar el texto ni los primeros toques del visitante
    let espera = 0;
    const conIdle = typeof window.requestIdleCallback === "function";
    const cuandoEsteLibre = () => {
      espera = conIdle ? window.requestIdleCallback(cargar, { timeout: 2500 }) : window.setTimeout(cargar, 1200);
    };
    if (document.readyState === "complete") cuandoEsteLibre();
    else window.addEventListener("load", cuandoEsteLibre, { once: true });
    return () => {
      control.abort();
      window.removeEventListener("load", cuandoEsteLibre);
      if (conIdle) window.cancelIdleCallback(espera);
      else window.clearTimeout(espera);
    };
  }, []);

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={contenedor} className="relative aspect-square w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/globo/globo.svg" alt="" width={600} height={600} decoding="async"
        className={`absolute inset-[5.5%] h-[89%] w-[89%] transition-opacity duration-1000 ${lista ? "opacity-0" : "opacity-90"}`} />
      {coords && (
        // El lienzo es 30 % más grande que el globo (la cámara se alejó en proporción) para que quepan las órbitas
        <div className={`absolute -inset-[15%] transition-opacity duration-1000 ${lista ? "opacity-100" : "opacity-0"}`}>
          <SinFallos><Escena coords={coords} movil={movil} activa={visible} alListo={() => setLista(true)} /></SinFallos>
        </div>
      )}
    </div>
  );
}
