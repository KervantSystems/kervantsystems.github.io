"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// three.js se descarga aparte y solo en el navegador, después de que la página ya se ve
const Escena = dynamic(() => import("./Escena"), { ssr: false });

function puedeUsar3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conexion?.saveData) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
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
    fetch("/globo/tierra.json", { signal: control.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => Array.isArray(d) && setCoords(d))
      .catch(() => {});
    return () => control.abort();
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
      <img src="/globo/globo.svg" alt="" width={600} height={600} fetchPriority="high"
        className={`absolute inset-[5.5%] h-[89%] w-[89%] transition-opacity duration-1000 ${lista ? "opacity-0" : "opacity-90"}`} />
      {coords && (
        // El lienzo es 30 % más grande que el globo (la cámara se alejó en proporción) para que quepan las órbitas
        <div className={`absolute -inset-[15%] transition-opacity duration-1000 ${lista ? "opacity-100" : "opacity-0"}`}>
          <Escena coords={coords} movil={movil} activa={visible} alListo={() => setLista(true)} />
        </div>
      )}
    </div>
  );
}
