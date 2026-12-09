import Image from "next/image";
import { sitio } from "@/contenido/sitio";
import Destellos from "@/componentes/escena/Destellos";
import GloboPortada from "@/componentes/escena/GloboPortada";
import { Aparecer, TituloPortada } from "@/componentes/ui/Animaciones";
import { Revelar, Tarjeta } from "@/componentes/ui/Interaccion";
import { Movimiento } from "@/componentes/ui/Movimiento";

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

function Titulo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <Aparecer className="mb-12 max-w-2xl">
      <p className="mb-3 flex items-center gap-3 text-xs font-semibold tracking-[0.25em] text-cian uppercase">
        <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent to-cian" />{etiqueta}
      </p>
      <h2 className="text-3xl font-bold text-balance text-white sm:text-4xl">{children}</h2>
    </Aparecer>
  );
}

/** Halo de color difuso para dar profundidad al fondo de una sección. */
function Halo({ className }: { className: string }) {
  return <div aria-hidden className={`pointer-events-none absolute -z-10 rounded-full blur-3xl ${className}`} />;
}

export default function Inicio() {
  return (
    <>
      <Revelar />
      <Movimiento />
      {datosDeEjemplo && (
        <p className="bg-amber-100 px-4 py-2 text-center text-xs text-amber-900">
          Sitio en construcción: los precios, proyectos y datos de contacto que ve aquí son de ejemplo.
        </p>
      )}

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-fondo/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-3 lg:px-8">
          <a href="#inicio" aria-label="Kervant Systems, inicio">
            <Image src="/marca/logotipo-fondo-oscuro.svg" alt="Kervant Systems" width={170} height={47} priority />
          </a>
          <nav className="hidden gap-7 text-sm text-slate-300 md:flex" aria-label="Secciones">
            {SECCIONES.map(([ruta, nombre]) => (
              <a key={ruta} href={ruta} className="relative transition hover:text-white after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-cian after:transition-transform hover:after:scale-x-100">{nombre}</a>
            ))}
          </nav>
          <a href="#contacto" className="boton px-4 py-2 text-sm">Contacto</a>
        </div>
      </header>

      <main id="inicio" className="overflow-x-clip">
        {/* Portada */}
        <section data-progreso="salida" className="relative isolate overflow-hidden">
          <div aria-hidden className="cuadricula pointer-events-none absolute inset-0 -z-10" />
          <Halo className="top-1/4 right-[-10%] h-[36rem] w-[36rem] bg-azul/20" />
          <Halo className="-top-40 -left-40 h-96 w-96 bg-cian/10" />
          <Halo className="bottom-[-10rem] left-[30%] hidden h-[26rem] w-[40rem] bg-azul/[0.12] md:block" />
          <Destellos className="absolute inset-0 -z-10 h-full w-full" />

          {/* El globo: a la derecha en pantallas grandes, detrás del texto en celulares */}
          <div className="pointer-events-none absolute top-[-4%] right-[-30%] w-[110vw] opacity-80 sm:right-[-25%] sm:w-[85vw] md:top-1/2 md:right-[-14%] md:w-[min(62vw,820px)] md:-translate-y-1/2 md:opacity-100 lg:right-auto lg:left-[50%] lg:w-[min(58vw,1040px,105svh)] xl:left-[46%] 2xl:left-[47%]">
            <div className="globo-salida"><GloboPortada /></div>
          </div>

          <div className="relative mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-7xl items-end px-5 pt-[60vw] pb-16 md:items-center md:py-24 lg:px-8">
            <div className="texto-salida max-w-xl md:max-w-[34rem] lg:max-w-[38rem] xl:max-w-[40rem]">
              <Aparecer>
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-cian/25 bg-cian/[0.06] px-3 py-1 text-xs font-semibold tracking-[0.2em] text-cian uppercase backdrop-blur">
                  <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-cian shadow-[0_0_10px_var(--color-cian)]" />
                  {portada.etiqueta}
                </p>
              </Aparecer>
              <TituloPortada texto={portada.titulo}
                className="text-4xl leading-[1.08] font-bold tracking-tight text-balance text-white drop-shadow-[0_2px_20px_rgb(4_10_24/0.8)] sm:text-5xl lg:text-6xl xl:text-7xl" />
              <Aparecer retraso={0.5}>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300 xl:max-w-xl xl:text-xl">{portada.texto}</p>
              </Aparecer>
              <Aparecer retraso={0.65} className="mt-9 flex flex-wrap gap-3">
                <a href="#contacto" className="boton">{portada.boton} <span aria-hidden>→</span></a>
                <a href="#soluciones" className="boton-contorno">{portada.botonSecundario}</a>
              </Aparecer>
              {portada.destacados.length > 0 && (
                <Aparecer retraso={0.8}>
                  <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/[0.08] pt-6 text-sm text-slate-400">
                    {portada.destacados.map((d) => (
                      <li key={d} className="flex items-center gap-2">
                        <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 text-cian"><path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="m3.5 8.5 3 3 6-7" /></svg>
                        {d}
                      </li>
                    ))}
                  </ul>
                </Aparecer>
              )}
            </div>
          </div>
          <div aria-hidden className="separador" />
        </section>

        {/* Servicios */}
        <section id="servicios" className="relative isolate">
          <Halo className="top-20 left-[-10%] h-80 w-80 bg-azul/10" />
          <div className="seccion">
            <Titulo etiqueta="Servicios">Qué hacemos</Titulo>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {servicios.map((s, i) => (
                <Aparecer key={s.titulo} retraso={i * 0.08} className="h-full">
                  <Tarjeta className="h-full">
                    <span className="font-mono text-sm text-cian">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-3 text-lg font-semibold text-white">{s.titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.descripcion}</p>
                  </Tarjeta>
                </Aparecer>
              ))}
            </div>
          </div>
        </section>

        {/* Soluciones por tipo de negocio */}
        <section id="soluciones" className="relative isolate bg-fondo-2/40">
          <Halo className="right-[-5%] bottom-0 h-96 w-96 bg-cian/[0.07]" />
          <div className="seccion">
            <Titulo etiqueta="Soluciones">Una solución para cada tipo de negocio</Titulo>
            <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {soluciones.map((s, i) => (
                <Aparecer key={s.negocio} retraso={i * 0.05}
                  className="group grid gap-1 py-6 transition-colors hover:bg-white/[0.02] sm:grid-cols-[240px_1fr] sm:gap-8 sm:px-3">
                  <dt className="flex items-center gap-3 font-titulo text-lg font-semibold text-white">
                    <span aria-hidden className="h-2 w-2 rounded-full bg-azul transition group-hover:bg-cian group-hover:shadow-[0_0_12px_var(--color-cian)]" />
                    {s.negocio}
                  </dt>
                  <dd className="pl-5 leading-relaxed text-slate-400 sm:pl-0">{s.incluye}</dd>
                </Aparecer>
              ))}
            </dl>
            <p className="mt-6 text-sm text-slate-500">¿Su negocio no está en la lista? Lo revisamos en el diagnóstico.</p>
          </div>
        </section>

        {/* Cómo trabajamos */}
        <section className="relative isolate">
          <div aria-hidden className="cuadricula pointer-events-none absolute inset-0 -z-10 opacity-60" />
          <div className="seccion">
            <Titulo etiqueta="Método">Cómo trabajamos</Titulo>
            <div data-progreso="recorrido" className="relative" style={{ "--n": proceso.length } as React.CSSProperties}>
              {/* Pista y relleno de la línea: se llena con el scroll */}
              <div aria-hidden className="absolute top-1 bottom-2 left-[5px] w-px bg-white/10 lg:top-[5px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto">
                <div className="linea-relleno absolute inset-0 bg-gradient-to-b from-cian via-azul to-cian shadow-[0_0_12px_var(--color-cian)] lg:bg-gradient-to-r" />
              </div>
              <ol className="grid gap-10 pl-9 lg:grid-cols-4 lg:gap-8 lg:pt-8 lg:pl-0">
                {proceso.map((p, i) => (
                  <Aparecer key={p.paso} como="li" retraso={i * 0.12} className="relative">
                    <div className="paso" style={{ "--i": i } as React.CSSProperties}>
                      <span aria-hidden className="absolute top-1 -left-9 h-[11px] w-[11px] rounded-full border border-white/25 bg-fondo lg:-top-8 lg:left-0">
                        <span className="paso-punto absolute -inset-px rounded-full bg-cian shadow-[0_0_16px_var(--color-cian)]" />
                      </span>
                      <div className="paso-texto">
                        <span className="font-mono text-sm text-cian">Paso {i + 1}</span>
                        <h3 className="mt-1 text-lg font-semibold text-white">{p.paso}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.texto}</p>
                      </div>
                    </div>
                  </Aparecer>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Proyectos */}
        {proyectos.length > 0 && (
          <section id="proyectos" className="relative isolate bg-fondo-2/40">
            <Halo className="top-10 left-1/3 h-80 w-80 bg-azul/10" />
            <div className="seccion">
              <Titulo etiqueta="Proyectos">Lo que hemos construido</Titulo>
              <div className="grid gap-5 md:grid-cols-3">
                {proyectos.map((p, i) => {
                  const enlace = enlaceSeguro(p.enlace);
                  return (
                    <Aparecer key={p.nombre} como="article" retraso={i * 0.08} className="h-full">
                      <Tarjeta className="flex h-full flex-col">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="font-semibold tracking-wide text-cian uppercase">{p.sector}</span>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-slate-300">{p.estado}</span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-white">{p.nombre}</h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{p.descripcion}</p>
                        {enlace && <a href={enlace} target="_blank" rel="noreferrer" className="mt-4 text-sm font-medium text-cian hover:underline">Ver proyecto →</a>}
                      </Tarjeta>
                    </Aparecer>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Planes */}
        <section id="planes" className="relative isolate">
          <Halo className="top-1/3 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 bg-azul/[0.12]" />
          <div className="seccion">
            <Titulo etiqueta="Planes">Elija por dónde empezar</Titulo>
            <div className="grid items-stretch gap-5 md:grid-cols-3">
              {planes.map((p, i) => (
                <Aparecer key={p.nombre} retraso={i * 0.1} className="h-full">
                  <Tarjeta destacada={p.destacado} className="flex h-full flex-col">
                    {p.destacado && <span className="mb-3 self-start rounded-full bg-azul px-3 py-0.5 text-xs font-medium text-white shadow-[0_0_20px_rgb(0_102_255/0.6)]">El más elegido</span>}
                    <h3 className="text-xl font-bold text-white">{p.nombre}</h3>
                    <p className="mt-1 text-sm text-slate-400">{p.paraQuien}</p>
                    {mostrarPrecios ? (
                      <div className="mt-5">
                        <p className="font-titulo text-3xl font-bold text-white tabular-nums">{p.mensualidad}<span className="text-sm font-normal text-slate-400"> /mes</span></p>
                        <p className="mt-1 text-sm text-slate-500">Instalación: {p.instalacion}</p>
                      </div>
                    ) : (
                      <p className="mt-5 font-titulo text-lg font-semibold text-white">Solicitar cotización</p>
                    )}
                    <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-300">
                      {p.incluye.map((x) => (
                        <li key={x} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cian" />{x}</li>
                      ))}
                    </ul>
                    <a href="#contacto" className={`mt-6 ${p.destacado ? "boton" : "boton-claro"}`}>Me interesa</a>
                  </Tarjeta>
                </Aparecer>
              ))}
            </div>
            <p className="mt-6 text-sm text-slate-500">{sitio.notaPlanes}</p>
          </div>
        </section>

        {/* Nosotros */}
        <section id="nosotros" className="relative isolate bg-fondo-2/40">
          <div className="seccion grid gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <Titulo etiqueta="Nosotros">{nosotros.titulo}</Titulo>
              <Aparecer><p className="-mt-4 text-lg leading-relaxed text-slate-300">{nosotros.texto}</p></Aparecer>
            </div>
            <ul className="space-y-5 self-end">
              {nosotros.valores.map((v, i) => (
                <Aparecer key={v.nombre} como="li" retraso={i * 0.1} className="border-l-2 border-cian/70 pl-4">
                  <h3 className="font-semibold text-white">{v.nombre}</h3>
                  <p className="text-sm text-slate-400">{v.texto}</p>
                </Aparecer>
              ))}
            </ul>
          </div>
        </section>

        {/* Contacto */}
        <section id="contacto" className="relative isolate overflow-hidden">
          <div aria-hidden className="separador" />
          <Halo className="-bottom-40 left-1/4 h-[28rem] w-[28rem] bg-azul/20" />
          <div className="seccion grid gap-10 md:grid-cols-2">
            <div>
              <Titulo etiqueta="Contacto">{contacto.titulo}</Titulo>
              <Aparecer><p className="-mt-4 text-lg leading-relaxed text-slate-300">{contacto.texto}</p></Aparecer>
              <Aparecer retraso={0.1} className="mt-8 flex flex-wrap gap-3">
                {whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer" className="boton">Escribir por WhatsApp</a>
                  : <span className="boton cursor-not-allowed opacity-60" aria-disabled="true">WhatsApp disponible pronto</span>}
                {correo && <a href={correo} className="boton-contorno">Enviar un correo</a>}
              </Aparecer>
            </div>
            <Aparecer retraso={0.15}>
              <Tarjeta>
                <dl className="grid content-start gap-5 text-sm sm:grid-cols-2">
                  <div><dt className="text-slate-500">WhatsApp</dt><dd className="mt-1 font-mono text-base text-white">{contacto.whatsapp}</dd></div>
                  <div><dt className="text-slate-500">Correo</dt><dd className="mt-1 text-base break-all text-white">{contacto.correo}</dd></div>
                  <div><dt className="text-slate-500">Ubicación</dt><dd className="mt-1 text-base text-white">{contacto.ciudad}</dd></div>
                  <div><dt className="text-slate-500">Horario</dt><dd className="mt-1 text-base text-white">{contacto.horario}</dd></div>
                  {contacto.instagram && (
                    <div><dt className="text-slate-500">Instagram</dt>
                      <dd className="mt-1 text-base text-white"><a href={`https://instagram.com/${contacto.instagram}`} target="_blank" rel="noreferrer" className="hover:underline">@{contacto.instagram}</a></dd></div>
                  )}
                  {contacto.github && (
                    <div><dt className="text-slate-500">GitHub</dt>
                      <dd className="mt-1 text-base text-white"><a href={`https://github.com/${contacto.github}`} target="_blank" rel="noreferrer" className="hover:underline">github.com/{contacto.github}</a></dd></div>
                  )}
                </dl>
              </Tarjeta>
            </Aparecer>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] bg-[#030712] text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm lg:px-8">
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
