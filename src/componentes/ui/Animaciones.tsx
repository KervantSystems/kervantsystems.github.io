/**
 * Animaciones de aparición hechas con CSS (ver globals.css).
 * El contenido llega visible en el HTML: solo se oculta para animarlo cuando JavaScript está activo
 * (clase "js" en <html>) y el visitante no pidió reducir el movimiento. Así, si el JS falla o tarda,
 * la página se ve completa igual.
 */

type Etiqueta = "div" | "li" | "article";

/** Hace aparecer su contenido (sube y se aclara) cuando entra en pantalla. Lo activa <Revelar />. */
export function Aparecer({ children, retraso = 0, className = "", como: Como = "div" }: {
  children: React.ReactNode; retraso?: number; className?: string; como?: Etiqueta;
}) {
  return (
    <Como className={`aparecer ${className}`} style={{ "--retraso": `${retraso}s` } as React.CSSProperties}>
      {children}
    </Como>
  );
}

/** Título principal que entra palabra por palabra al cargar la página. */
export function TituloPortada({ texto, className }: { texto: string; className?: string }) {
  const palabras = texto.split(" ");
  return (
    <h1 className={className} aria-label={texto}>
      {palabras.map((p, i) => (
        <span key={i} aria-hidden className="palabra">
          <span style={{ "--retraso": `${0.15 + i * 0.08}s` } as React.CSSProperties}>{p}</span>
          {i < palabras.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
