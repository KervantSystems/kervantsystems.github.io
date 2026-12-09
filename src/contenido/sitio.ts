/**
 * TODO EL CONTENIDO DEL SITIO ESTÁ EN ESTE ARCHIVO.
 * Para cambiar un texto, un servicio, un proyecto, un precio o un dato de contacto,
 * edítalo aquí y sube el cambio: el sitio se publica solo.
 */

export type Sitio = typeof sitio;

export const sitio = {
  /**
   * Mientras sea `true`, el sitio muestra un aviso de "información de ejemplo",
   * no enlaza el WhatsApp ni el correo y pide a los buscadores que no lo indexen.
   * Cámbialo a `false` cuando los datos de este archivo sean reales.
   */
  datosDeEjemplo: true,

  /** Si es `false`, los planes dicen "Solicitar cotización" en lugar del precio. */
  mostrarPrecios: true,

  marca: {
    nombre: "Kervant Systems",
    eslogan: "El núcleo de la innovación.",
    descripcion: "Ingeniería tecnológica: software, automatización e integración para negocios locales.",
  },

  portada: {
    etiqueta: "Ingeniería tecnológica",
    titulo: "Software a la medida de su negocio",
    texto:
      "Diseñamos herramientas sencillas para que lleve el control de su negocio desde el celular: quién entró, cuánto se vendió y qué quedó pendiente.",
    boton: "Solicitar una demostración",
    botonSecundario: "Ver soluciones",
    /** Frases cortas que aparecen bajo los botones de la portada. Déjala vacía ([]) para ocultarlas. */
    destacados: ["Diagnóstico sin costo", "Periodo de prueba", "Soporte por WhatsApp"],
  },

  servicios: [
    {
      titulo: "Software de gestión",
      descripcion: "Una solución lista para su tipo de negocio, que se configura con sus precios, servicios y forma de trabajar.",
    },
    {
      titulo: "Automatización de procesos",
      descripcion: "Reducimos las tareas repetitivas y el control en cuadernos u hojas de cálculo.",
    },
    {
      titulo: "Integración de sistemas",
      descripcion: "Conectamos las herramientas, los datos y los procesos que su negocio ya usa.",
    },
    {
      titulo: "Presencia digital",
      descripcion: "Página del negocio, ficha de Google Maps y contacto directo por WhatsApp.",
    },
  ],

  soluciones: [
    { negocio: "Parqueaderos", incluye: "Entrada y salida por placa, cobro automático por tiempo, cierre de caja por turno y reporte diario." },
    { negocio: "Barberías", incluye: "Agenda en línea, recordatorios de cita, agenda por barbero y liquidación de comisiones." },
    { negocio: "Talleres", incluye: "Orden de servicio con fotos del vehículo, cotizaciones por WhatsApp e historial por placa." },
    { negocio: "Veterinarias", incluye: "Historia clínica, carné de vacunas digital, citas y recordatorios." },
    { negocio: "Restaurantes", incluye: "Menú con código QR, pedidos directos por WhatsApp y cierre de caja." },
  ],

  proceso: [
    { paso: "Diagnóstico", texto: "Visitamos el negocio y entendemos qué problema hay que resolver primero." },
    { paso: "Propuesta", texto: "Partimos de una solución estándar y la ajustamos a la necesidad y al presupuesto." },
    { paso: "Prueba", texto: "El negocio usa la solución antes de comprometerse." },
    { paso: "Acompañamiento", texto: "Capacitación, soporte y mejoras continuas." },
  ],

  /**
   * Publica solo proyectos reales que se puedan demostrar.
   * Si la lista queda vacía ([]), la sección no aparece en el sitio.
   * `enlace` es opcional y debe empezar por https://
   */
  proyectos: [
    {
      nombre: "Proyecto de ejemplo 1",
      sector: "Parqueadero",
      estado: "Ejemplo",
      descripcion: "Descripción de ejemplo. Aquí irá el problema que tenía el negocio y lo que se resolvió.",
      enlace: "",
    },
    {
      nombre: "Proyecto de ejemplo 2",
      sector: "Barbería",
      estado: "Ejemplo",
      descripcion: "Descripción de ejemplo. Aquí irá el problema que tenía el negocio y lo que se resolvió.",
      enlace: "",
    },
    {
      nombre: "Proyecto de ejemplo 3",
      sector: "Automatización",
      estado: "Ejemplo",
      descripcion: "Descripción de ejemplo. Aquí irá el problema que tenía el negocio y lo que se resolvió.",
      enlace: "",
    },
  ],

  /** Los precios son texto libre: "$300.000", "Desde $300.000", etc. `destacado` resalta un plan. */
  planes: [
    {
      nombre: "Presencia",
      paraQuien: "Para que lo encuentren y lo contacten.",
      instalacion: "$000.000",
      mensualidad: "$00.000",
      incluye: ["Página del negocio", "Ficha de Google Maps", "Botón de WhatsApp"],
      destacado: false,
    },
    {
      nombre: "Operación",
      paraQuien: "El software de su tipo de negocio.",
      instalacion: "$000.000",
      mensualidad: "$000.000",
      incluye: ["Todo lo del plan Presencia", "Software de gestión del negocio", "Capacitación", "Soporte por WhatsApp"],
      destacado: true,
    },
    {
      nombre: "Pro",
      paraQuien: "Para negocios con varias sedes.",
      instalacion: "$000.000",
      mensualidad: "$000.000",
      incluye: ["Todo lo del plan Operación", "Varias sedes", "Reportes avanzados", "Ajustes a la medida"],
      destacado: false,
    },
  ],
  notaPlanes: "Todos los planes incluyen un periodo de prueba y no tienen cláusula de permanencia.",

  nosotros: {
    titulo: "Quiénes somos",
    texto:
      "Kervant Systems es un emprendimiento de ingeniería tecnológica de Bogotá. Diseñamos y desarrollamos software, automatizamos procesos e integramos sistemas para resolver necesidades reales de negocios locales.",
    valores: [
      { nombre: "Precisión", texto: "Cuidamos la calidad técnica y los detalles." },
      { nombre: "Confianza", texto: "Actuamos con transparencia y responsabilidad." },
      { nombre: "Evolución", texto: "Diseñamos soluciones preparadas para crecer." },
    ],
  },

  contacto: {
    titulo: "Hablemos de su negocio",
    texto: "Cuéntenos qué necesita. La primera visita y el diagnóstico no tienen costo.",
    /** Celular colombiano de 10 dígitos. */
    whatsapp: "300 000 0000",
    mensajeWhatsApp: "Hola, quiero conocer las soluciones de Kervant Systems.",
    correo: "contacto@ejemplo.com",
    ciudad: "Bogotá, Colombia",
    horario: "Lunes a sábado, 8:00 a. m. a 6:00 p. m.",
    /** Usuario sin la arroba. Déjalo vacío ("") para no mostrarlo. */
    instagram: "",
    github: "KervantSystems",
  },
};
