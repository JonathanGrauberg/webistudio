/* Configuración del sistema Arkos FC.
   Es lo ÚNICO que cambia al llevar este código a un proyecto propio (arkosfutbolclub.com.ar):
   ver components/arkos/MIGRACION.md. */

export const CONFIG = {
  /** true = muestra la franja "Demo · datos de ejemplo" y el botón "Reiniciar demo". En producción: false. */
  DEMO: true,
  CLUB: "Arkos FC",
  CLUB_FULL: "Arkos Fútbol Club",
  CITY: "Paraná",
  /** Carpeta pública donde están logo.webp y demás imágenes. */
  ASSETS: "/demo/arkos",
  /** Clave del localStorage. En producción desaparece: los datos viven en la base. */
  STORAGE_KEY: "arkos-demo-v5",
  /** WhatsApp de contacto que se muestra en la web. */
  WHATSAPP: "343 455-1120",
  /** Cuotas 2026 según la ficha de inscripción del club. La matrícula anual equivale a 1 cuota. */
  CUOTAS: [
    { desde: 2009, hasta: 2010, monto: 24000 },
    { desde: 2011, hasta: 2015, monto: 48000 },
    { desde: 2016, hasta: 2021, monto: 42000 },
  ],
  CUOTA_FEM: 36000,
  /** Pedido de indumentaria: cómo se hace (se muestra en el catálogo). */
  PEDIDO_INFO: "Elegí el artículo y el talle y tocá “Pedir”. Se paga una seña (por lo general el 50%) al hacer el pedido y el resto al retirar, en efectivo o por transferencia. La secretaría te avisa cuando está listo.",
} as const
