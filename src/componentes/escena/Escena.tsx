"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Ciudades que se conectan con Bogotá: [nombre, latitud, longitud]. */
const BOGOTA: [number, number] = [4.71, -74.07];
const DESTINOS: [string, number, number][] = [
  ["Medellín", 6.25, -75.56],
  ["Cali", 3.45, -76.53],
  ["Barranquilla", 10.96, -74.8],
  ["Bucaramanga", 7.12, -73.12],
  ["Ciudad de Panamá", 8.98, -79.52],
  ["Quito", -0.18, -78.47],
  ["Lima", -12.05, -77.04],
  ["Miami", 25.76, -80.19],
  ["Ciudad de México", 19.43, -99.13],
  ["São Paulo", -23.55, -46.63],
  ["Santiago", -33.45, -70.67],
  ["Madrid", 40.42, -3.7],
];

const RADIO = 1;
const GRADO = Math.PI / 180;

function aVector(lat: number, lon: number, r = RADIO) {
  const la = lat * GRADO, lo = lon * GRADO;
  return new THREE.Vector3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
}

/* ---------- Puntos de tierra ---------- */

const verticePuntos = /* glsl */ `
  uniform float uTiempo;
  uniform float uTamano;
  attribute float aAzar;
  varying float vBrillo;
  varying float vFrente;
  varying float vDestello;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // Qué tanto mira el punto hacia la cámara: los del borde se ven más tenues
    vec3 normal = normalize(normalMatrix * position);
    vFrente = clamp(dot(normal, normalize(-mv.xyz)), 0.0, 1.0);
    // Parpadeo suave, distinto para cada punto
    float parpadeo = 0.55 + 0.45 * sin(uTiempo * (0.6 + aAzar * 1.8) + aAzar * 40.0);
    vBrillo = mix(0.45, 1.0, parpadeo);
    // Uno de cada ocho puntos se enciende de vez en cuando con un destello breve
    vDestello = step(0.875, aAzar) * pow(max(0.0, sin(uTiempo * 0.45 + aAzar * 731.0)), 48.0);
    gl_PointSize = uTamano * (0.8 + aAzar * 0.5) * (1.0 + vDestello * 2.6) * (3.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentoPuntos = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vBrillo;
  varying float vFrente;
  varying float vDestello;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float suave = smoothstep(0.5, 0.0, d);
    vec3 color = mix(uColorA, uColorB, vFrente * vBrillo);
    color = mix(color, vec3(0.92, 0.98, 1.0), vDestello * smoothstep(0.3, 0.0, d));
    float alfa = suave * vBrillo * (0.25 + 0.75 * vFrente);
    gl_FragColor = vec4(color, max(alfa, vDestello * suave * vFrente));
  }
`;

function Tierra({ coords, tamano }: { coords: number[]; tamano: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometria = useMemo(() => {
    const n = coords.length / 2;
    const pos = new Float32Array(n * 3);
    const azar = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      aVector(coords[i * 2] / 10, coords[i * 2 + 1] / 10, RADIO * 1.003).toArray(pos, i * 3);
      azar[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aAzar", new THREE.BufferAttribute(azar, 1));
    return g;
  }, [coords]);
  const uniforms = useMemo(() => ({
    uTiempo: { value: 0 },
    uTamano: { value: tamano },
    uColorA: { value: new THREE.Color("#1a5fe8") },
    uColorB: { value: new THREE.Color("#8fe3ff") },
  }), [tamano]);

  useFrame((_, dt) => { if (material.current) material.current.uniforms.uTiempo.value += dt; });

  return (
    <points geometry={geometria}>
      <shaderMaterial ref={material} vertexShader={verticePuntos} fragmentShader={fragmentoPuntos} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------- Esfera oscura y atmósfera ---------- */

const verticeFresnel = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vVista = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentoNucleo = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  void main() {
    float borde = pow(1.0 - max(dot(vNormal, vVista), 0.0), 3.0);
    vec3 base = vec3(0.012, 0.035, 0.09);
    gl_FragColor = vec4(base + vec3(0.0, 0.32, 0.95) * borde * 0.8, 1.0);
  }
`;
const fragmentoAtmosfera = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vVista;
  void main() {
    // Se dibuja la cara de atrás de una esfera más grande: en el borde exterior la normal es
    // perpendicular a la vista (brillo 0) y hacia el globo apunta en contra (más brillo)
    float i = pow(clamp(-dot(vNormal, vVista), 0.0, 1.0), 1.6) * 1.5;
    gl_FragColor = vec4(mix(vec3(0.0, 0.4, 1.0), vec3(0.0, 0.83, 1.0), 0.35), i);
  }
`;

function Nucleo() {
  return (
    <>
      {/* Tapa los puntos de la cara oculta del globo */}
      <mesh>
        <sphereGeometry args={[RADIO, 64, 64]} />
        <shaderMaterial vertexShader={verticeFresnel} fragmentShader={fragmentoNucleo} />
      </mesh>
      <mesh scale={1.18}>
        <sphereGeometry args={[RADIO, 64, 64]} />
        <shaderMaterial vertexShader={verticeFresnel} fragmentShader={fragmentoAtmosfera}
          side={THREE.BackSide} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}

/* ---------- Arcos de conexión ---------- */

const verticeArcos = /* glsl */ `
  attribute float aT;
  attribute float aDesfase;
  varying float vT;
  varying float vDesfase;
  void main() {
    vT = aT;
    vDesfase = aDesfase;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentoArcos = /* glsl */ `
  uniform float uTiempo;
  varying float vT;
  varying float vDesfase;
  void main() {
    // Un pulso de luz recorre cada arco desde Bogotá; detrás queda una estela que se apaga
    float cabeza = fract(uTiempo * 0.22 + vDesfase) * 1.6 - 0.1;
    float estela = smoothstep(cabeza - 0.35, cabeza, vT) * step(vT, cabeza);
    float base = 0.22;
    vec3 color = mix(vec3(0.0, 0.4, 1.0), vec3(0.6, 0.95, 1.0), estela);
    gl_FragColor = vec4(color, base + estela * 0.95);
  }
`;

function Arcos() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { geometria, extremos } = useMemo(() => {
    const SEG = 64;
    const pos: number[] = [], t: number[] = [], desfase: number[] = [];
    const a = aVector(...BOGOTA);
    const extremos: number[] = [];
    DESTINOS.forEach(([, lat, lon], k) => {
      const b = aVector(lat, lon);
      const angulo = a.angleTo(b);
      const altura = 0.04 + angulo * 0.28;
      const d = Math.random();
      let previo: THREE.Vector3 | null = null;
      for (let i = 0; i <= SEG; i++) {
        const s = i / SEG;
        // Interpolación sobre la esfera, levantada en el medio
        const p = new THREE.Vector3().copy(a).lerp(b, s).normalize().multiplyScalar(RADIO * (1.004 + altura * Math.sin(Math.PI * s)));
        if (previo) {
          pos.push(previo.x, previo.y, previo.z, p.x, p.y, p.z);
          t.push((i - 1) / SEG, s);
          desfase.push(d + k * 0.13, d + k * 0.13);
        }
        previo = p;
      }
      b.multiplyScalar(1.006).toArray(extremos, extremos.length);
    });
    a.multiplyScalar(1.006).toArray(extremos, extremos.length);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aT", new THREE.Float32BufferAttribute(t, 1));
    g.setAttribute("aDesfase", new THREE.Float32BufferAttribute(desfase, 1));
    return { geometria: g, extremos: new Float32Array(extremos) };
  }, []);
  const uniforms = useMemo(() => ({ uTiempo: { value: 0 } }), []);
  useFrame((_, dt) => { if (material.current) material.current.uniforms.uTiempo.value += dt; });

  return (
    <>
      <lineSegments geometry={geometria}>
        <shaderMaterial ref={material} vertexShader={verticeArcos} fragmentShader={fragmentoArcos} uniforms={uniforms}
          transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <Ciudades posiciones={extremos} />
    </>
  );
}

const verticeCiudades = /* glsl */ `
  uniform float uTiempo;
  varying float vFase;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vFase = fract(uTiempo * 0.5 + position.x * 3.0);
    gl_PointSize = (14.0 + vFase * 26.0) * (3.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragmentoCiudades = /* glsl */ `
  varying float vFase;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    // Punto central fijo y un anillo que se expande y se desvanece
    float centro = smoothstep(0.14, 0.0, d * (1.0 + vFase * 1.9));
    float anillo = smoothstep(0.05, 0.0, abs(d - 0.45)) * (1.0 - vFase);
    gl_FragColor = vec4(vec3(0.5, 0.92, 1.0), max(centro, anillo * 0.8));
  }
`;

function Ciudades({ posiciones }: { posiciones: Float32Array }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTiempo: { value: 0 } }), []);
  useFrame((_, dt) => { if (material.current) material.current.uniforms.uTiempo.value += dt; });
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posiciones, 3]} />
      </bufferGeometry>
      <shaderMaterial ref={material} vertexShader={verticeCiudades} fragmentShader={fragmentoCiudades} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------- Órbitas con satélites ---------- */

const verticeOrbita = /* glsl */ `
  attribute float aT;
  varying float vT;
  void main() {
    vT = aT;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentoOrbita = /* glsl */ `
  uniform float uTiempo;
  uniform float uVelocidad;
  uniform float uFase;
  varying float vT;
  void main() {
    // Trazo tenue del anillo y un satélite que lo recorre dejando estela
    float cabeza = fract(uTiempo * uVelocidad + uFase);
    float tras = fract(cabeza - vT);
    float estela = pow(1.0 - tras, 14.0);
    vec3 color = mix(vec3(0.0, 0.35, 1.0), vec3(0.65, 0.95, 1.0), estela);
    gl_FragColor = vec4(color, 0.16 + estela * 0.85);
  }
`;

function Orbita({ radio, inclinacion, velocidad, fase }: {
  radio: number; inclinacion: [number, number, number]; velocidad: number; fase: number;
}) {
  const satelite = useRef<THREE.Mesh>(null);
  const geometria = useMemo(() => {
    const N = 256, pos = new Float32Array(N * 3), t = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      pos.set([Math.cos(a) * radio, 0, Math.sin(a) * radio], i * 3);
      t[i] = i / N;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aT", new THREE.BufferAttribute(t, 1));
    return g;
  }, [radio]);
  const uniforms = useMemo(() => ({ uTiempo: { value: 0 }, uVelocidad: { value: velocidad }, uFase: { value: fase } }), [velocidad, fase]);

  useFrame((_, dt) => {
    const u = uniforms.uTiempo;
    u.value += dt;
    const a = ((u.value * velocidad + fase) % 1) * Math.PI * 2;
    satelite.current?.position.set(Math.cos(a) * radio, 0, Math.sin(a) * radio);
  });

  return (
    <group rotation={inclinacion}>
      <lineLoop geometry={geometria}>
        <shaderMaterial vertexShader={verticeOrbita} fragmentShader={fragmentoOrbita} uniforms={uniforms}
          transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineLoop>
      <mesh ref={satelite}>
        <sphereGeometry args={[0.012, 12, 12]} />
        <meshBasicMaterial color="#d8f6ff" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------- Partículas de fondo ---------- */

function Particulas({ cantidad }: { cantidad: number }) {
  const ref = useRef<THREE.Points>(null);
  const posiciones = useMemo(() => {
    const p = new Float32Array(cantidad * 3);
    for (let i = 0; i < cantidad; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(2.2 + Math.random() * 3.5);
      v.toArray(p, i * 3);
    }
    return p;
  }, [cantidad]);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.012; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[posiciones, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.012} color="#5fb8ff" transparent opacity={0.55} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------- Globo completo ---------- */

function Globo({ coords, movil }: { coords: number[]; movil: boolean }) {
  const inclinacion = useRef<THREE.Group>(null);
  const giro = useRef<THREE.Group>(null);
  const puntero = useRef({ x: 0, y: 0 });
  const impulso = useRef(0);

  // Al hacer scroll el globo toma un impulso de giro, que se va frenando solo
  useEffect(() => {
    let previo = window.scrollY;
    const desplazar = () => {
      const y = window.scrollY;
      impulso.current = Math.max(-0.6, Math.min(0.6, impulso.current + (y - previo) * 0.0012));
      previo = y;
    };
    window.addEventListener("scroll", desplazar, { passive: true });
    return () => window.removeEventListener("scroll", desplazar);
  }, []);

  // Se sigue el mouse en toda la ventana, no solo sobre el lienzo
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      puntero.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      puntero.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, []);

  useFrame((_, dt) => {
    if (giro.current) giro.current.rotation.y += dt * (0.06 + impulso.current);
    impulso.current *= Math.exp(-dt * 2.5);
    const g = inclinacion.current;
    if (g) {
      // Inclinación base, más un parallax suave hacia el mouse
      const k = 1 - Math.exp(-dt * 2.5);
      g.rotation.x += (8 * GRADO + puntero.current.y * 0.18 - g.rotation.x) * k;
      g.rotation.z += (0.2 + puntero.current.x * -0.06 - g.rotation.z) * k;
      g.position.x += (puntero.current.x * 0.06 - g.position.x) * k;
    }
  });

  return (
    <group ref={inclinacion} rotation={[8 * GRADO, 0, 0.2]}>
      <group ref={giro} rotation={[0, 52 * GRADO, 0]}>
        <Nucleo />
        <Tierra coords={coords} tamano={movil ? 6.5 : 5.5} />
        <Arcos />
      </group>
      {/* Las órbitas no giran con la Tierra: cada una lleva su propio ritmo. En celular se omiten
          porque el globo queda detrás del texto */}
      {!movil && <>
        <Orbita radio={1.42} inclinacion={[1.25, 0, 0.35]} velocidad={0.05} fase={0} />
        <Orbita radio={1.58} inclinacion={[1.85, 0.2, -0.5]} velocidad={-0.035} fase={0.4} />
      </>}
    </group>
  );
}

/**
 * Compila los shaders en segundo plano (sin bloquear la página) antes del primer cuadro.
 * Donde el navegador no puede compilar en paralelo, compileAsync igual reparte el trabajo.
 */
function Precompilar({ alListo }: { alListo: () => void }) {
  const { gl, scene, camera } = useThree();
  const aviso = useRef(alListo);
  aviso.current = alListo;
  useEffect(() => {
    let vivo = true;
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .then(() => { if (vivo) aviso.current(); });
    return () => { vivo = false; };
  }, [gl, scene, camera]);
  return null;
}

export default function Escena({ coords, movil, activa, alListo }: {
  coords: number[]; movil: boolean; activa: boolean; alListo: () => void;
}) {
  const [compilada, setCompilada] = useState(false);
  // En celulares se usa la mitad de los puntos
  const puntos = useMemo(() => {
    if (!movil) return coords;
    const r: number[] = [];
    for (let i = 0; i < coords.length; i += 4) r.push(coords[i], coords[i + 1]);
    return r;
  }, [coords, movil]);

  const aviso = useRef(alListo);
  aviso.current = alListo;
  useEffect(() => {
    // Se avisa que está lista un cuadro después de empezar a dibujar, para que el fundido no muestre un lienzo vacío
    if (compilada) requestAnimationFrame(() => requestAnimationFrame(() => aviso.current()));
  }, [compilada]);

  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 45 }}
      dpr={movil ? [1, 1.5] : [1, 2]}
      frameloop={activa && compilada ? "always" : "never"}
      gl={{ antialias: !movil, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Globo coords={puntos} movil={movil} />
      <Particulas cantidad={movil ? 250 : 700} />
      <Precompilar alListo={() => setCompilada(true)} />
    </Canvas>
  );
}
