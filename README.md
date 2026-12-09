# Kervant Systems · Sitio web

Sitio público de [Kervant Systems](https://kervantsystems.com): quiénes somos, qué hacemos, las soluciones por tipo de negocio, proyectos, planes y contacto.

Es un sitio estático hecho con Next.js y Tailwind CSS, publicado con GitHub Pages.

## Cambiar el contenido

Todo el contenido está en un solo archivo: [`src/contenido/sitio.ts`](src/contenido/sitio.ts).

Ahí se editan los textos, los servicios, los proyectos, los precios y los datos de contacto. Al subir el cambio a la rama `main`, el sitio se publica solo en uno o dos minutos.

Dos interruptores al inicio de ese archivo:

| Opción | Qué hace |
|---|---|
| `datosDeEjemplo` | Mientras sea `true`, el sitio avisa que la información es de ejemplo, no enlaza el WhatsApp ni el correo y pide a los buscadores que no lo indexen. Se pasa a `false` cuando los datos sean reales. |
| `mostrarPrecios` | Si es `false`, los planes dicen "Solicitar cotización" en lugar del precio. |

## Trabajar en local

Requiere Node.js 22 y pnpm.

```
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # genera el sitio estático en out/
```

## Globo 3D y animaciones

La portada muestra un globo 3D hecho con three.js ([`src/componentes/escena/`](src/componentes/escena/)):

- Se carga después del resto de la página y solo si el equipo puede con él. Quienes piden reducir el movimiento, tienen activado el ahorro de datos, usan un celular Android de gama baja o un navegador sin WebGL ven la imagen fija [`public/globo/globo.svg`](public/globo/globo.svg).
- Los puntos del mapa y esa imagen salen de `node scripts/generar-globo.mjs` (datos de Natural Earth, dominio público). Solo hay que volver a correrlo si cambia la densidad de puntos o el encuadre.
- Las animaciones de aparición y de scroll están en CSS ([`globals.css`](src/app/globals.css)) y en [`src/componentes/ui/`](src/componentes/ui/). Sin JavaScript, la página se ve completa.

## Publicación

El flujo [`.github/workflows/publicar.yml`](.github/workflows/publicar.yml) construye el sitio y lo publica en GitHub Pages con cada cambio en `main`.

Para que funcione, en el repositorio debe estar elegido **Settings → Pages → Source: GitHub Actions**.

## Marca

Los colores, las tipografías y el logotipo siguen el manual de identidad de Kervant Systems: azul corporativo `#0B1F44`, azul tecnológico `#0066FF` y cian `#00D4FF`; Montserrat para títulos e Inter para texto.
