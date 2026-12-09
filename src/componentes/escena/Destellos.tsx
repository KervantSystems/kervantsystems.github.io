"use client";

import { useEffect, useRef } from "react";

type Particula = { x: number; y: number; r: number; vx: number; vy: number; fase: number; vel: number; cian: boolean };
type Fugaz = { x: number; y: number; vx: number; vy: number; vida: number; largo: number };

/**
 * Fondo de la portada: partículas que flotan y parpadean, estrellas fugaces de vez en cuando
 * y líneas que conectan con el mouse las partículas cercanas. Es un canvas 2D liviano,
 * independiente del globo 3D. Se pausa fuera de pantalla y queda quieto si se pidió reducir el movimiento.
 */
export default function Destellos({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lienzo = ref.current;
    const ctx = lienzo?.getContext("2d");
    if (!lienzo || !ctx) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tactil = window.matchMedia("(pointer: coarse)").matches;

    // Cada partícula se dibuja copiando una imagen ya hecha (mucho más barato que trazar un círculo por partícula)
    const sprite = (color: string) => {
      const c = document.createElement("canvas");
      c.width = c.height = 32;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, color); grad.addColorStop(0.25, color); grad.addColorStop(0.5, color + "40"); grad.addColorStop(1, color + "00");
      g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
      return c;
    };
    const SPRITE_AZUL = sprite("#3d8bff"), SPRITE_CIAN = sprite("#5fe3ff");

    let ancho = 0, alto = 0, dpr = 1;
    let particulas: Particula[] = [];
    const fugaces: Fugaz[] = [];
    let proximaFugaz = 2;
    const mouse = { x: -9999, y: -9999 };

    const crear = () => {
      const r = lienzo.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = r.width; alto = r.height;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cantidad = Math.round(Math.min(260, (ancho * alto) / (tactil ? 14000 : 7000)));
      particulas = Array.from({ length: cantidad }, () => ({
        x: Math.random() * ancho, y: Math.random() * alto,
        r: 0.4 + Math.random() ** 3 * 1.8,
        vx: (Math.random() - 0.5) * 0.08, vy: -0.03 - Math.random() * 0.12,
        fase: Math.random() * Math.PI * 2, vel: 0.5 + Math.random() * 1.8,
        cian: Math.random() < 0.35,
      }));
    };

    const dibujar = (t: number, dt: number) => {
      ctx.clearRect(0, 0, ancho, alto);

      // Líneas tipo constelación entre el mouse y las partículas cercanas (solo si el mouse está sobre la portada)
      const RADIO = 150;
      ctx.lineWidth = 0.6;
      const conMouse = mouse.x > -RADIO && mouse.x < ancho + RADIO && mouse.y > -RADIO && mouse.y < alto + RADIO;
      if (conMouse) for (const p of particulas) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < RADIO) {
          ctx.strokeStyle = `rgba(0, 190, 255, ${(1 - d / RADIO) * 0.35})`;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      }

      for (const p of particulas) {
        p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
        if (p.y < -5) { p.y = alto + 5; p.x = Math.random() * ancho; }
        if (p.x < -5) p.x = ancho + 5; else if (p.x > ancho + 5) p.x = -5;
        const brillo = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * p.vel + p.fase)) ** 2;
        ctx.globalAlpha = brillo * (p.r > 1.2 ? 0.95 : 0.6);
        const img = p.cian ? SPRITE_CIAN : SPRITE_AZUL;
        const t2 = p.r * 4; // el sprite tiene el núcleo en su cuarto central
        ctx.drawImage(img, p.x - t2, p.y - t2, t2 * 2, t2 * 2);
        // Las más grandes tienen un halo y una cruz de luz cuando están en su punto más brillante
        if (p.r > 1.2 && brillo > 0.8) {
          const k = (brillo - 0.8) / 0.2;
          ctx.fillStyle = p.cian ? "#5fe3ff" : "#3d8bff";
          ctx.globalAlpha = k * 0.5;
          ctx.fillRect(p.x - p.r * 5, p.y - 0.4, p.r * 10, 0.8);
          ctx.fillRect(p.x - 0.4, p.y - p.r * 5, 0.8, p.r * 10);
          ctx.globalAlpha = k * 0.3;
          ctx.drawImage(img, p.x - p.r * 8, p.y - p.r * 8, p.r * 16, p.r * 16);
        }
      }
      ctx.globalAlpha = 1;

      // Estrellas fugaces
      proximaFugaz -= dt;
      if (proximaFugaz <= 0) {
        proximaFugaz = 3 + Math.random() * 5;
        const ang = (200 + Math.random() * 25) * (Math.PI / 180);
        const v = 9 + Math.random() * 5;
        fugaces.push({ x: ancho * (0.3 + Math.random() * 0.7), y: alto * Math.random() * 0.4,
          vx: Math.cos(ang) * v, vy: -Math.sin(ang) * v, vida: 1, largo: 90 + Math.random() * 90 });
      }
      for (let i = fugaces.length - 1; i >= 0; i--) {
        const f = fugaces[i];
        f.x += f.vx * dt * 60; f.y += f.vy * dt * 60; f.vida -= dt * 0.9;
        if (f.vida <= 0) { fugaces.splice(i, 1); continue; }
        const v = Math.hypot(f.vx, f.vy);
        const cola = { x: f.x - (f.vx / v) * f.largo, y: f.y - (f.vy / v) * f.largo };
        const g = ctx.createLinearGradient(f.x, f.y, cola.x, cola.y);
        g.addColorStop(0, `rgba(190, 240, 255, ${f.vida})`);
        g.addColorStop(1, "rgba(0, 120, 255, 0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(cola.x, cola.y); ctx.stroke();
        ctx.globalAlpha = f.vida; ctx.fillStyle = "#e6f9ff";
        ctx.beginPath(); ctx.arc(f.x, f.y, 1.4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    crear();
    if (quieto) { dibujar(0, 0); return; }

    let visible = true, cuadro = 0, previo = performance.now();
    const intervalo = tactil ? 1000 / 30 - 2 : 0; // en celular basta con 30 cuadros por segundo
    const ciclo = (ahora: number) => {
      cuadro = requestAnimationFrame(ciclo);
      if (ahora - previo < intervalo) return;
      const dt = Math.min((ahora - previo) / 1000, 0.05);
      previo = ahora;
      dibujar(ahora / 1000, dt);
    };
    const iniciar = () => { if (!cuadro && visible) { previo = performance.now(); cuadro = requestAnimationFrame(ciclo); } };
    const parar = () => { cancelAnimationFrame(cuadro); cuadro = 0; };

    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) iniciar(); else parar(); });
    obs.observe(lienzo);
    const ro = new ResizeObserver(crear);
    ro.observe(lienzo);
    const mover = (e: PointerEvent) => {
      const r = lienzo.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const salir = () => { mouse.x = mouse.y = -9999; };
    if (!tactil) {
      window.addEventListener("pointermove", mover, { passive: true });
      document.addEventListener("pointerleave", salir);
    }
    iniciar();
    return () => {
      parar(); obs.disconnect(); ro.disconnect();
      window.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerleave", salir);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}
