"use client"

import { ArrowRight, MapPin } from "./icons"
import { CONFIG } from "@/lib/arkos/config"
import { NewsSection, PubLayout } from "./public"
import { Logo, Marca, Reveal, delay } from "./ui"

/* Textos institucionales del club (tomados de sus placas de presentación). */
const VALORES = ["Respeto", "Esfuerzo", "Compañerismo", "Solidaridad", "Compromiso", "Superación", "Humildad", "Pasión"]
const INSTALACIONES = [
  "3 canchas de fútbol 11", "2 canchas de fútbol 9", "2 canchas de fútbol 7", "1 cancha de fútbol 5 sintético",
  "Gimnasio techado", "Gimnasio de musculación", "Espacios verdes", "Todas las canchas iluminadas",
]
const BLOQUES: [string, string, string[]][] = [
  ["Nuestra metodología", "Formar un futbolista es mucho más que enseñar técnica o táctica", [
    "Nuestra metodología de entrenamiento está diseñada para acompañar el desarrollo integral de cada jugador, respetando su edad, su proceso de aprendizaje y sus objetivos.",
    "Trabajamos con una planificación progresiva que integra los aspectos técnicos, tácticos, físicos, coordinativos y socioemocionales del juego. Incorporamos nuevas herramientas, tecnologías y enfoques que potencian el aprendizaje.",
  ]],
  ["Giras deportivas", "Aprender también es vivir experiencias", [
    "Las giras deportivas están pensadas para que nuestros jugadores puedan viajar para enfrentar a clubes afiliados a AFA, conocer distintas metodologías de entrenamiento y seguir creciendo dentro y fuera de la cancha.",
  ]],
  ["Alianzas AFA", "Puentes hacia nuevas oportunidades", [
    "Nuestros jugadores podrán acceder a pruebas en clubes afiliados a la AFA gracias a alianzas estratégicas que estamos desarrollando.",
    "Podrán vivir experiencias de evaluación en instituciones del fútbol argentino.",
  ]],
]

const Sec = ({ eyebrow, title }: { eyebrow: string; title: string }) => (
  <Reveal className="grid gap-2">
    <span className="eyebrow">{eyebrow}</span>
    <h2 className="h-sec w-fit">{title}</h2>
  </Reveal>
)

export function PClub() {
  return (
    <PubLayout on="home">
      <section className="hero">
        <div className="medio-escudo" />
        <div className="chome mx-auto max-w-[1200px] px-5">
          <div className="relative grid max-w-[780px] gap-5 pt-12 pb-16">
            <div className="fade-up flex items-center gap-4 text-white" style={delay(0.05)}>
              <span className="escudo w-[64px]" role="img" aria-label="Escudo de Arkos FC" />
              <Marca className="text-[26px]" />
            </div>
            <h1 className="fade-up" style={delay(0.15)}>Formamos futbolistas,<br /><em>formamos personas.</em></h1>
            <p className="lead fade-up" style={delay(0.3)}>
              ARKOS nace como la evolución de un proyecto formativo con bases sólidas y una visión renovada. Con la experiencia adquirida a través de la metodología formativa de River Plate, iniciamos un camino con identidad propia, donde el desarrollo integral del futbolista sigue siendo el eje principal.
            </p>
            <div className="fade-up flex flex-wrap gap-2.5" style={delay(0.45)}>
              <a className="btn red cut" href="#/inscripcion">Inscribite <ArrowRight size={16} className="arr" /></a>
              <a className="btn ghost cut" href="#/instalaciones">Instalaciones</a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1200px] px-5">
        <section className="grid gap-6 pt-14">
          <Sec eyebrow="Quiénes somos" title="Misión y visión" />
          <div className="grid gap-3 md:grid-cols-2">
            <Reveal className="icard cut">
              <p className="lead">Formar personas y futbolistas a través de un proceso de entrenamiento integral, en un entorno de aprendizaje de excelencia donde cada jugador pueda desarrollar al máximo su potencial deportivo y humano.</p>
            </Reveal>
            <Reveal className="icard cut" d={0.08}>
              <p className="lead">Promovemos una formación basada en la mejora continua, el respeto por los procesos individuales y la pasión por el juego, generando oportunidades que impulsen el crecimiento dentro y fuera de la cancha.</p>
            </Reveal>
          </div>
          <Reveal className="flex flex-wrap gap-2">
            {VALORES.map((v) => <span key={v} className="chip red cut cut-s">{v}</span>)}
          </Reveal>
        </section>

        <section className="grid gap-3 pt-14 md:grid-cols-3">
          {BLOQUES.map(([eyebrow, title, ps], i) => (
            <Reveal key={eyebrow} className="icard cut" d={i * 0.08}>
              <span className="eyebrow">{eyebrow}</span>
              <h3>{title}</h3>
                            {ps.map((t) => <p key={t} className="mut m-0">{t}</p>)}
            </Reveal>
          ))}
        </section>

        <section className="grid gap-6 pt-14">
          <Sec eyebrow="Indumentaria" title="La camiseta" />
          <div className="grid gap-3 sm:grid-cols-2">
            {["frente", "espalda"].map((lado, i) => (
              <Reveal key={lado} className="cut overflow-hidden" d={i * 0.08}>
                <img className="block w-full" src={`/demo/arkos/camiseta-${lado}.webp`} alt={`Camiseta Arkos, ${lado}`} width={900} height={900} loading="lazy" />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="grid gap-6 pt-14">
          <Sec eyebrow="Complejo Leguan" title="Instalaciones" />
          <Reveal className="icard cut">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {INSTALACIONES.map((t) => <div key={t} className="cut cut-s bg-(--s2) px-3.5 py-3 font-semibold">{t}</div>)}
            </div>
            <a className="btn ghost cut w-fit" href="#/instalaciones">Ver instalaciones <ArrowRight size={16} className="arr" /></a>
            <p className="mut m-0 flex items-center gap-2"><MapPin size={15} /> Ruta 12 y Patat, Colonia Avellaneda, Paraná · WhatsApp {CONFIG.WHATSAPP}</p>
          </Reveal>
        </section>

        <NewsSection />

        <Reveal className="icard cut mt-14 justify-items-start">
          <span className="eyebrow">Torneo Grandeza</span>
          <h3>Próximamente · 22 al 25 de mayo 2027</h3>
          <a className="btn ghost cut" href="#/torneo">Más información <ArrowRight size={16} className="arr" /></a>
        </Reveal>

        <Reveal className="mt-14 grid justify-items-center gap-3 text-center">
          <Logo size={60} />
          <p className="d m-0 text-2xl font-extrabold">Porque el futuro no se espera, se construye.</p>
          <p className="mut m-0">Bienvenidos a Arkos.</p>
        </Reveal>
      </div>
    </PubLayout>
  )
}

export function PInstalaciones() {
  return (
    <PubLayout on="inst">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 pt-14">
        <Sec eyebrow="Complejo Leguan" title="Instalaciones" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INSTALACIONES.map((t, i) => (
            <Reveal key={t} className="cut grid overflow-hidden bg-(--s1)" d={(i % 3) * 0.08}>
              <div className="foto-pend"><span>Fotos próximamente</span></div>
              <h3 className="d m-0 p-4 text-xl font-extrabold uppercase">{t}</h3>
            </Reveal>
          ))}
        </div>
        <Reveal className="icard cut justify-items-start">
          <p className="m-0 flex items-center gap-2"><MapPin size={16} /> Ruta 12 y Patat, Colonia Avellaneda, Paraná</p>
          <p className="mut m-0">WhatsApp {CONFIG.WHATSAPP}</p>
          <a className="btn ghost cut" href="https://www.google.com/maps/search/?api=1&query=Ruta+12+y+Patat+Colonia+Avellaneda" target="_blank" rel="noreferrer">Cómo llegar</a>
        </Reveal>
      </div>
    </PubLayout>
  )
}
