/**
 * Genera los datos del globo de la portada a partir del mapa de Natural Earth (dominio público):
 *   public/globo/tierra.json  puntos [lat, lon, lat, lon, ...] (en décimas de grado) que caen sobre tierra
 *   public/globo/globo.svg    imagen fija del mismo globo, que se ve mientras carga el 3D
 *                             o cuando el visitante pidió reducir el movimiento
 *
 * Solo hay que volver a correrlo si cambia la densidad de puntos o el encuadre:
 *   node scripts/generar-globo.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoContains, geoOrthographic, geoPath, geoGraticule10, geoDistance } from "d3-geo";

const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve("world-atlas/land-110m.json"), "utf8"));
const tierra = feature(topo, topo.objects.land);

// Reparte N puntos de forma pareja sobre la esfera (espiral de Fibonacci) y se queda con los de tierra
const N = 36000;
const oro = Math.PI * (3 - Math.sqrt(5));
const puntos = [];
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lon = ((((i * oro * 180) / Math.PI) % 360) + 360) % 360 - 180;
  if (geoContains(tierra, [lon, lat])) puntos.push(Math.round(lat * 10), Math.round(lon * 10));
}

mkdirSync("public/globo", { recursive: true });
writeFileSync("public/globo/tierra.json", JSON.stringify(puntos));

// Imagen fija: el mismo encuadre con el que arranca la escena 3D (Sudamérica a la vista, algo inclinada)
const T = 600;
const proyeccion = geoOrthographic().scale(T / 2 - 20).translate([T / 2, T / 2]).rotate([52, -8, 11.5]).clipAngle(90);
const ruta = geoPath(proyeccion);
// Cada punto visible es un trazo de largo cero con punta redonda; se agrupan en 3 tonos según qué tan al borde estén
const tonos = ["", "", ""];
const centro = [-52, 8];
for (let i = 0; i < puntos.length; i += 2) {
  const lonlat = [puntos[i + 1] / 10, puntos[i] / 10];
  if (geoDistance(lonlat, centro) > Math.PI / 2 - 0.02) continue; // cara oculta
  const [x, y] = proyeccion(lonlat);
  const d = Math.hypot(x - T / 2, y - T / 2) / (T / 2 - 20);
  tonos[d > 0.85 ? 0 : d > 0.6 ? 1 : 2] += `M${x.toFixed(0)} ${y.toFixed(0)}h0`;
}
const circulos = tonos.map((d, i) => `<path d="${d}" stroke-opacity="${[0.35, 0.65, 1][i]}"/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${T} ${T}" width="${T}" height="${T}">
<defs>
<radialGradient id="atm" cx="50%" cy="50%" r="50%"><stop offset="86%" stop-color="#0066ff" stop-opacity="0"/><stop offset="93%" stop-color="#1d8bff" stop-opacity=".45"/><stop offset="100%" stop-color="#00d4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="esfera" cx="42%" cy="38%" r="62%"><stop offset="0%" stop-color="#0b2a66"/><stop offset="100%" stop-color="#040b1d"/></radialGradient>
</defs>
<circle cx="${T / 2}" cy="${T / 2}" r="${T / 2}" fill="url(#atm)"/>
<circle cx="${T / 2}" cy="${T / 2}" r="${T / 2 - 20}" fill="url(#esfera)"/>
<path d="${ruta(geoGraticule10())}" fill="none" stroke="#1d6bff" stroke-opacity=".12" stroke-width=".6"/>
<g fill="none" stroke="#4fb4ff" stroke-width="3" stroke-linecap="round">${circulos}</g>
</svg>`;
writeFileSync("public/globo/globo.svg", svg);

console.log(`${puntos.length / 2} puntos de tierra · tierra.json ${(JSON.stringify(puntos).length / 1024).toFixed(0)} KB · globo.svg ${(svg.length / 1024).toFixed(0)} KB`);
