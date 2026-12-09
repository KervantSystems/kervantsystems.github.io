import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Montserrat } from "next/font/google";
import { sitio } from "@/contenido/sitio";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["600", "700"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://kervantsystems.com"),
  title: `${sitio.marca.nombre} · ${sitio.portada.titulo}`,
  description: sitio.marca.descripcion,
  // Mientras el contenido sea de ejemplo, se pide a los buscadores que no indexen el sitio
  robots: sitio.datosDeEjemplo ? { index: false, follow: false } : undefined,
  openGraph: { title: sitio.marca.nombre, description: sitio.marca.descripcion, locale: "es_CO", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Habilita las animaciones de aparición; si el JS no arranca en 3 s, se quitan y todo queda visible */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.classList.contains('revelar-listo'))d.classList.remove('js')},3000)" }} />
      </head>
      <body className={`${inter.variable} ${montserrat.variable} ${jetbrains.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
