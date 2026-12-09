import Image from "next/image";
import { sitio } from "@/contenido/sitio";

const { portada, servicios, soluciones, proceso, proyectos, planes, nosotros, contacto, datosDeEjemplo, mostrarPrecios } = sitio;

const SECCIONES = [
  ["#servicios", "Servicios"],
  ["#soluciones", "Soluciones"],
  ...(proyectos.length ? [["#proyectos", "Proyectos"]] : []),
  ["#planes", "Planes"],
  ["#nosotros", "Nosotros"],
];

/** Enlace de WhatsApp; null si el número no es un celular colombiano o si los datos son de ejemplo. */
function enlaceWhatsApp() {
  const digitos = contacto.whatsapp.replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
  if (datosDeEjemplo || !/^3\d{9}$/.test(digitos)) return null;
  return `https://wa.me/57${digitos}?text=${encodeURIComponent(contacto.mensajeWhatsApp)}`;
}
const whatsapp = enlaceWhatsApp();
const correo = !datosDeEjemplo && /^\S+@\S+\.\S+$/.test(contacto.correo) ? `mailto:${contacto.correo}` : null;
const enlaceSeguro = (url: string) => (/^https:\/\/\S+$/i.test(url) ? url : null);

function Titulo({ etiqueta, children, claro = false }: { etiqueta: string; children: React.ReactNode; claro?: boolean }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className={`mb-2 text-xs font-semibold tracking-[0.2em] uppercase ${claro ? "text-cian" : "text-azul"}`}>{etiqueta}</p>
      <h2 className={`text-3xl font-bold text-balance sm:text-4xl ${claro ? "text-white" : "text-marino"}`}>{children}</h2>
    </div>
  );
}

export default function Inicio() {
  return (
    <>
      {datosDeEjemplo && (
        <p className="bg-amber-100 px-4 py-2 text-center text-xs text-amber-900">
          Sitio en construcción: los precios, proyectos y datos de contacto que ve aquí son de ejemplo.
        </p>
      )}

      <header className="sticky top-0 z-10 border-b border-white/10 bg-marino/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3">
          <a href="#inicio" aria-label="Kervant Systems, inicio">
            <Image src="/marca/logotipo-fondo-oscuro.svg" alt="Kervant Systems" width={170} height={47} priority />
          </a>
          <nav className="hidden gap-6 text-sm text-slate-300 md:flex" aria-label="Secciones">
            {SECCIONES.map(([ruta, nombre]) => <a key={ruta} href={ruta} className="transition hover:text-white">{nombre}</a>)}
          </nav>
          <a href="#contacto" className="boton px-4 py-2 text-sm">Contacto</a>
        </div>
      </header>

      <main id="inicio">
        {/* Portada */}
        <section className="relative overflow-hidden bg-marino text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.25fr_1fr] md:py-28">
            <div>
              <p className="mb-4 text-xs font-semibold tracking-[0.25em] text-cian uppercase">{portada.etiqueta}</p>
              <h1 className="text-4xl leading-tight font-bold text-balance sm:text-5xl lg:text-6xl">{portada.titulo}</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">{portada.texto}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#contacto" className="boton">{portada.boton}</a>
                <a href="#soluciones" className="boton-contorno">{portada.botonSecundario}</a>
              </div>
            </div>
            <div className="hidden justify-self-center md:block">
              <Image src="/marca/isotipo.svg" alt="" width={300} height={240} priority />
            </div>
          </div>
          <div aria-hidden className="flex h-1.5"><span className="w-1/4 bg-cian" /><span className="flex-1 bg-azul" /></div>
        </section>

        {/* Servicios */}
        <section id="servicios" className="seccion">
          <Titulo etiqueta="Servicios">Qué hacemos</Titulo>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {servicios.map((s, i) => (
              <article key={s.titulo} className="rounded-2xl border border-linea bg-white p-6">
                <span className="font-mono text-sm text-azul">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-semibold text-marino">{s.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.descripcion}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Soluciones por tipo de negocio */}
        <section id="soluciones" className="bg-white">
          <div className="seccion">
            <Titulo etiqueta="Soluciones">Una solución para cada tipo de negocio</Titulo>
            <dl className="divide-y divide-linea border-y border-linea">
              {soluciones.map((s) => (
                <div key={s.negocio} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <dt className="font-titulo text-lg font-semibold text-marino">{s.negocio}</dt>
                  <dd className="leading-relaxed text-slate-600">{s.incluye}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm text-slate-500">¿Su negocio no está en la lista? Lo revisamos en el diagnóstico.</p>
          </div>
        </section>

        {/* Cómo trabajamos */}
        <section className="bg-marino text-white">
          <div className="seccion">
            <Titulo etiqueta="Método" claro>Cómo trabajamos</Titulo>
            <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {proceso.map((p, i) => (
                <li key={p.paso} className="border-t-2 border-cian pt-4">
                  <span className="font-mono text-sm text-cian">Paso {i + 1}</span>
                  <h3 className="mt-1 text-lg font-semibold">{p.paso}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Proyectos */}
        {proyectos.length > 0 && (
          <section id="proyectos" className="seccion">
            <Titulo etiqueta="Proyectos">Lo que hemos construido</Titulo>
            <div className="grid gap-5 md:grid-cols-3">
              {proyectos.map((p) => {
                const enlace = enlaceSeguro(p.enlace);
                return (
                  <article key={p.nombre} className="flex flex-col rounded-2xl border border-linea bg-white p-6">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold tracking-wide text-azul uppercase">{p.sector}</span>
                      <span className="rounded-full bg-nieve px-2.5 py-0.5 text-slate-600">{p.estado}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold text-marino">{p.nombre}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{p.descripcion}</p>
                    {enlace && <a href={enlace} target="_blank" rel="noreferrer" className="mt-4 text-sm font-medium text-azul hover:underline">Ver proyecto →</a>}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Planes */}
        <section id="planes" className="bg-white">
          <div className="seccion">
            <Titulo etiqueta="Planes">Elija por dónde empezar</Titulo>
            <div className="grid gap-5 md:grid-cols-3">
              {planes.map((p) => (
                <article key={p.nombre} className={`flex flex-col rounded-2xl border p-6 ${p.destacado ? "border-azul bg-nieve ring-1 ring-azul" : "border-linea bg-white"}`}>
                  {p.destacado && <span className="mb-3 self-start rounded-full bg-azul px-3 py-0.5 text-xs font-medium text-white">El más elegido</span>}
                  <h3 className="text-xl font-bold text-marino">{p.nombre}</h3>
                  <p className="mt-1 text-sm text-slate-600">{p.paraQuien}</p>
                  {mostrarPrecios ? (
                    <div className="mt-5">
                      <p className="font-titulo text-3xl font-bold text-marino tabular-nums">{p.mensualidad}<span className="text-sm font-normal text-slate-500"> /mes</span></p>
                      <p className="mt-1 text-sm text-slate-500">Instalación: {p.instalacion}</p>
                    </div>
                  ) : (
                    <p className="mt-5 font-titulo text-lg font-semibold text-marino">Solicitar cotización</p>
                  )}
                  <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
                    {p.incluye.map((x) => (
                      <li key={x} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-azul" />{x}</li>
                    ))}
                  </ul>
                  <a href="#contacto" className={`mt-6 ${p.destacado ? "boton" : "boton-claro"}`}>Me interesa</a>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm text-slate-500">{sitio.notaPlanes}</p>
          </div>
        </section>

        {/* Nosotros */}
        <section id="nosotros" className="seccion">
          <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <Titulo etiqueta="Nosotros">{nosotros.titulo}</Titulo>
              <p className="-mt-4 text-lg leading-relaxed text-slate-700">{nosotros.texto}</p>
            </div>
            <ul className="space-y-5 self-end">
              {nosotros.valores.map((v) => (
                <li key={v.nombre} className="border-l-2 border-azul pl-4">
                  <h3 className="font-semibold text-marino">{v.nombre}</h3>
                  <p className="text-sm text-slate-600">{v.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Contacto */}
        <section id="contacto" className="bg-marino text-white">
          <div className="seccion grid gap-10 md:grid-cols-2">
            <div>
              <Titulo etiqueta="Contacto" claro>{contacto.titulo}</Titulo>
              <p className="-mt-4 text-lg leading-relaxed text-slate-300">{contacto.texto}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer" className="boton">Escribir por WhatsApp</a>
                  : <span className="boton cursor-not-allowed opacity-60" aria-disabled="true">WhatsApp disponible pronto</span>}
                {correo && <a href={correo} className="boton-contorno">Enviar un correo</a>}
              </div>
            </div>
            <dl className="grid content-start gap-5 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-400">WhatsApp</dt><dd className="mt-1 font-mono text-base">{contacto.whatsapp}</dd></div>
              <div><dt className="text-slate-400">Correo</dt><dd className="mt-1 text-base break-all">{contacto.correo}</dd></div>
              <div><dt className="text-slate-400">Ubicación</dt><dd className="mt-1 text-base">{contacto.ciudad}</dd></div>
              <div><dt className="text-slate-400">Horario</dt><dd className="mt-1 text-base">{contacto.horario}</dd></div>
              {contacto.instagram && (
                <div><dt className="text-slate-400">Instagram</dt>
                  <dd className="mt-1 text-base"><a href={`https://instagram.com/${contacto.instagram}`} target="_blank" rel="noreferrer" className="hover:underline">@{contacto.instagram}</a></dd></div>
              )}
              {contacto.github && (
                <div><dt className="text-slate-400">GitHub</dt>
                  <dd className="mt-1 text-base"><a href={`https://github.com/${contacto.github}`} target="_blank" rel="noreferrer" className="hover:underline">github.com/{contacto.github}</a></dd></div>
              )}
            </dl>
          </div>
        </section>
      </main>

      <footer className="bg-[#071632] text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm">
          <div className="flex items-center gap-3">
            <Image src="/marca/isotipo.svg" alt="" width={26} height={21} />
            <span>{sitio.marca.nombre} · {sitio.marca.eslogan}</span>
          </div>
          <span>{contacto.ciudad}</span>
        </div>
      </footer>
    </>
  );
}
