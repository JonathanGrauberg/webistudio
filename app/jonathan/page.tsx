import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MapPin, MessageCircle } from "lucide-react"
import { RevealObserver } from "@/components/site/reveal"
import { SITE, whatsappLink } from "@/lib/site"

// Página personal pensada para quien contrata (RRHH, líderes técnicos), separada de la web del
// estudio. Todo sale del CV de tecnología y de los repos: tecnologías del package.json de cada
// proyecto, cantidad de modelos de Prisma, commits y tests contados en diciembre de 2026.

const CV = "/jonathan/CV-Jonathan-Grauberg.pdf"
const LINKEDIN = "https://www.linkedin.com/in/graubergjonathan"
const GITHUB = "https://github.com/JonathanGrauberg"

export const metadata: Metadata = {
  title: "Jonathan Grauberg · Desarrollador Full Stack",
  description:
    "Desarrollador Full Stack (Next.js, TypeScript, PostgreSQL). 8 sistemas en producción y 4 productos SaaS propios, de la reunión con el cliente a producción. Paraná, Argentina · remoto, híbrido o presencial.",
  alternates: { canonical: "/jonathan" },
  openGraph: {
    type: "profile",
    url: "/jonathan",
    title: "Jonathan Grauberg · Desarrollador Full Stack",
    description: "Sistemas web completos: de la reunión con el cliente a producción. Next.js, TypeScript, Prisma y PostgreSQL.",
    images: [{ url: "/jonathan/jonathan.webp", width: 560, height: 560, alt: "Jonathan Grauberg" }],
  },
  twitter: { card: "summary" },
}

const STATS = [
  { value: "8", label: "sistemas en producción" },
  { value: "4", label: "productos SaaS propios" },
  { value: "20+", label: "empresas clientes" },
  { value: "4+", label: "años desarrollando" },
]

const STACK: { group: string; daily: string[]; also?: string[] }[] = [
  { group: "Frontend", daily: ["Next.js (App Router)", "React 19", "TypeScript", "Tailwind CSS"], also: ["Vite", "GSAP", "Framer Motion", "PWA"] },
  { group: "Backend", daily: ["Node.js", "Server Actions y APIs REST", "Prisma ORM", "Zod"], also: ["Express", "Auth.js / NextAuth", "Better Auth", "Webhooks"] },
  { group: "Datos", daily: ["PostgreSQL", "Modelado relacional", "Migraciones"], also: ["MySQL", "SQL Server", "Supabase", "Firebase"] },
  { group: "Integraciones", daily: ["Mercado Pago (pagos, suscripciones, webhooks)", "Mails transaccionales (Resend, Nodemailer)"], also: ["Notificaciones push", "Almacenamiento en la nube", "APIs de OpenAI y Gemini"] },
  { group: "Calidad y deploy", daily: ["Git y GitHub", "Vercel", "Vitest", "Playwright"], also: ["Docker", "Neon", "Postman", "Figma"] },
  { group: "IA aplicada", daily: ["Claude Code (agentes de código)", "Claude", "ChatGPT"], also: ["Gemini", "GitHub Copilot"] },
]

type Case = {
  id: string
  name: string
  kind: string
  status: string
  problem: string
  built: string[]
  decisions: string[]
  flow: string[]
  facts: string[]
  stack: string[]
  image?: { src: string; width: number; height: number; alt: string; phone?: boolean }
  url?: string
}

const CASES: Case[] = [
  {
    id: "anclaje",
    name: ".anclaje",
    kind: "Producto propio · Salud mental",
    status: "En producción",
    problem:
      "Entre una sesión y otra, el psicólogo no sabe cómo estuvo su paciente, y la agenda, la historia clínica y los cobros están repartidos en papeles y planillas.",
    built: [
      "App instalable (PWA) para que el paciente registre emociones, un diario y autorregistros de TCC.",
      "Panel del profesional con agenda y recordatorios, historia clínica, evaluaciones y honorarios.",
      "Panel de administración para dar de alta profesionales.",
    ],
    decisions: [
      "Datos sensibles cifrados con AES-256-GCM y rotación de claves.",
      "Registro público solo para pacientes; los profesionales los da de alta el equipo.",
      "Decisiones de arquitectura documentadas en el repo (PLAN.md, DECISIONES.md).",
    ],
    flow: ["Paciente (PWA)", "Next.js · Server Actions", "Cifrado AES-256-GCM", "Prisma", "PostgreSQL"],
    facts: ["59 modelos de datos", "21 tests end-to-end (Playwright), con accesibilidad y privacidad", "133 tests unitarios (Vitest)", "Notificaciones push", "Más de 15 profesionales lo usan"],
    stack: ["Next.js 16", "React 19", "TypeScript", "Prisma 7", "PostgreSQL", "Better Auth", "Web Push", "Vitest", "Playwright"],
    image: { src: "/work/anclaje-app.webp", width: 430, height: 931, alt: "Rueda de las emociones en la app de .anclaje", phone: true },
    url: "https://anclaje.com.ar",
  },
  {
    id: "budgets",
    name: ".budgets",
    kind: "Producto propio · SaaS de gestión comercial",
    status: "En producción",
    problem:
      "Comercios y talleres que arman presupuestos a mano o en Excel, sin saber qué se aprobó, qué se cobró ni cuánto stock les queda.",
    built: [
      "Plataforma multiempresa: presupuestos en PDF con la marca de cada empresa, órdenes de trabajo con QR, remitos y recibos.",
      "Stock, gastos, tareas y tablero con métricas comerciales.",
      "Suscripciones y cobros con Mercado Pago, y onboarding guiado para nuevos usuarios.",
    ],
    decisions: [
      "Cada empresa ve solo sus datos (multiempresa sobre la misma base).",
      "Pagos confirmados por webhook de Mercado Pago, no por la redirección del navegador.",
      "Link público por presupuesto para que el cliente final lo vea y lo apruebe.",
    ],
    flow: ["Comercio", "Next.js", "Prisma", "PostgreSQL", "Webhook Mercado Pago"],
    facts: ["39 modelos de datos", "266 commits desde mayo de 2026", "PDF con la marca de cada empresa", "Órdenes de trabajo con QR"],
    stack: ["Next.js 16", "React 19", "TypeScript", "Prisma", "PostgreSQL", "NextAuth", "Mercado Pago", "Resend"],
    image: { src: "/work/budgets-dashboard.webp", width: 1600, height: 759, alt: "Tablero de .budgets con ingresos, pipeline y conversión" },
    url: "https://budgets.webistudio.net",
  },
  {
    id: "yatay",
    name: "Yatay",
    kind: "Producto propio · Gestión gastronómica",
    status: "En producción",
    problem:
      "Restaurantes y bares que toman pedidos en papel, pierden comandas entre la sala y la cocina y no tienen números del local.",
    built: [
      "Carta QR por mesa, pedidos a cocina y barra, sala y caja.",
      "Reservas online, compras y métricas del local.",
      "Panel de plataforma para dar de alta locales y activar módulos.",
    ],
    decisions: [
      "SaaS multi-tenant: cada local con su carta pública (/su-local) y sus datos aislados.",
      "Tests automáticos que verifican que un local no puede ver datos de otro.",
      "Ingreso con PIN para el personal (mozos, cocina, barra) y con usuario para dueños.",
    ],
    flow: ["Mesa (QR)", "Next.js", "Cocina / barra / caja", "Prisma", "PostgreSQL (Neon)"],
    facts: ["40 modelos de datos", "Aislamiento entre locales probado con tests", "Para Argentina y España"],
    stack: ["Next.js 16", "React 19", "TypeScript", "Prisma 7", "PostgreSQL", "Zod", "Vitest"],
    image: { src: "/work/yatay-carta.webp", width: 430, height: 932, alt: "Carta QR de Yatay vista desde el celular", phone: true },
    url: "https://yatay.webistudio.net",
  },
  {
    id: "oicsa",
    name: "OIC.SA",
    kind: "Cliente · Constructora vial de Entre Ríos",
    status: "En uso desde 2025",
    problem:
      "Una de las constructoras viales más importantes de Entre Ríos controlaba clientes, vehículos y vales de combustible con planillas sueltas.",
    built: [
      "CRM de clientes y vehículos, con la flota identificada por patente.",
      "Vales de combustible que se presentan en las estaciones, tickets de servicio y stock.",
      "Usuarios con permisos por rol y tableros de control.",
    ],
    decisions: [
      "Relevamiento con el equipo del cliente antes de diseñar las pantallas.",
      "Permisos por rol: cada área ve y hace solo lo que le corresponde.",
      "Importación de datos desde las planillas que ya usaban.",
    ],
    flow: ["Personal de la empresa", "Next.js + React", "Node.js", "SQL (PostgreSQL)"],
    facts: ["Sistema interno, en uso diario", "Hecho a medida del proceso del cliente"],
    stack: ["Next.js", "React", "Node.js", "PostgreSQL", "Tailwind CSS"],
  },
]

const TIMELINE = [
  {
    when: "2022 — hoy",
    what: "Fundador y Desarrollador Full Stack",
    where: "Webi Studio · Paraná, Entre Ríos",
    text: "Todo el ciclo: relevamiento con el cliente, diseño, base de datos, desarrollo, publicación y soporte. 8 sistemas en producción, 4 productos propios y sitios para más de 20 marcas.",
  },
  {
    when: "2021 — 2022",
    what: "Desarrollo Full Stack y Fundamentos de la Programación",
    where: "Digital Mind · cursos avalados por la UTN (60 h cada uno)",
    text: "Después, aprendizaje continuo con documentación oficial, proyectos reales e IA aplicada al desarrollo.",
  },
  {
    when: "2012 — 2017",
    what: "Atención al cliente y servicio técnico",
    where: "Agente oficial de Personal · Paraná",
    text: "Ventas y servicio técnico de garantía oficial (nivel 1). Reconocimiento de Personal S.A. al mejor speech de venta.",
  },
]

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Jonathan Grauberg",
  jobTitle: "Desarrollador Full Stack",
  url: `${SITE.url}/jonathan`,
  image: `${SITE.url}/jonathan/jonathan.webp`,
  email: SITE.email,
  address: { "@type": "PostalAddress", addressLocality: "Paraná", addressRegion: "Entre Ríos", addressCountry: "AR" },
  sameAs: [LINKEDIN, GITHUB],
  worksFor: { "@type": "Organization", name: "Webi Studio", url: SITE.url },
  knowsAbout: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "Prisma", "Mercado Pago"],
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[0.72rem] font-medium uppercase tracking-[0.24em] text-[var(--muted-dark)]">{children}</p>
}

function Chip({ children, strong = false }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.8rem] leading-tight ${
        strong ? "border-[var(--yellow)]/40 bg-[var(--yellow)]/10 text-[var(--cream)]" : "border-[var(--line-dark)] text-[var(--muted-dark)]"
      }`}
    >
      {children}
    </span>
  )
}

export default function JonathanPage() {
  return (
    <main className="min-h-screen bg-[var(--ink)] text-[var(--cream)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RevealObserver />

      {/* Barra */}
      <header className="sticky top-0 z-30 border-b border-[var(--line-dark)] bg-[var(--ink)]/85 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-[var(--gutter)]">
          <Link href="/" className="text-xl font-black tracking-tight">
            Webi<span className="text-[var(--yellow)]">.</span>
          </Link>
          <div className="flex items-center gap-5 text-sm">
            <a href="#proyectos" className="hidden text-[var(--muted-dark)] hover:text-[var(--cream)] sm:inline">Proyectos</a>
            <a href="#stack" className="hidden text-[var(--muted-dark)] hover:text-[var(--cream)] sm:inline">Tecnologías</a>
            <a href={CV} download className="inline-flex items-center gap-2 rounded-full bg-[var(--yellow)] px-4 py-2 font-semibold text-[var(--ink)] hover:brightness-95">
              CV <ArrowDown className="size-4" />
            </a>
          </div>
        </nav>
      </header>

      {/* Presentación */}
      <section className="mx-auto max-w-6xl px-[var(--gutter)] pb-16 pt-14 md:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="reveal relative mx-auto size-44 shrink-0 md:mx-0 md:size-60">
            <Image src="/jonathan/jonathan.webp" alt="Jonathan Grauberg" width={560} height={560} priority className="size-full rounded-full object-cover" />
            <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-medium ring-1 ring-[var(--line-dark)] md:bottom-5 md:right-4">
              <span className="size-2 rounded-full bg-[#3ddc84]" /> Disponible
            </span>
          </div>
          <div className="text-center md:text-left">
            <Label>Desarrollador Full Stack · Product builder</Label>
            <h1 className="reveal mt-4 text-5xl font-black leading-[0.95] tracking-tight md:text-7xl" style={{ "--delay": ".1s" } as React.CSSProperties}>
              Jonathan Grauberg<span className="text-[var(--yellow)]">.</span>
            </h1>
            <p className="reveal mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[var(--muted-dark)] md:mx-0 md:text-xl" style={{ "--delay": ".2s" } as React.CSSProperties}>
              Construyo sistemas web completos, <span className="text-[var(--cream)]">desde la primera reunión con el cliente hasta que el sistema está en producción y lo usan todos los días.</span>{" "}
              Busco sumarme a un equipo donde pueda mantener y mejorar sus sistemas y crear herramientas que ahorren tiempo.
            </p>
            <p className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[var(--muted-dark)] md:justify-start">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" /> Paraná, Entre Ríos, Argentina</span>
              <span>Remoto, híbrido o presencial</span>
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href={CV} download className="inline-flex items-center gap-2 rounded-full bg-[var(--yellow)] px-5 py-3 font-semibold text-[var(--ink)] hover:brightness-95">
                Descargar CV <ArrowDown className="size-4" />
              </a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--line-dark)] px-5 py-3 hover:border-[var(--cream)]">
                <Linkedin className="size-4" /> LinkedIn
              </a>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--line-dark)] px-5 py-3 hover:border-[var(--cream)]">
                <Github className="size-4" /> GitHub
              </a>
            </div>
          </div>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line-dark)] bg-[var(--line-dark)] md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-[var(--ink)] p-6">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-4xl font-black text-[var(--yellow)] md:text-5xl">{s.value}</dd>
              <dd className="mt-1 text-sm text-[var(--muted-dark)]">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Tecnologías */}
      <section id="stack" className="scroll-mt-20 border-t border-[var(--line-dark)] bg-[var(--ink-2)]">
        <div className="mx-auto max-w-6xl px-[var(--gutter)] py-20">
          <Label>Tecnologías</Label>
          <h2 className="reveal mt-4 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">Con lo que trabajo.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-dark)]">
            Sacado de los proyectos reales, no de una lista de deseos.{" "}
            <span className="whitespace-nowrap"><Chip strong>Amarillo</Chip> = uso diario</span>.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STACK.map((g) => (
              <div key={g.group} className="reveal rounded-2xl border border-[var(--line-dark)] p-6">
                <h3 className="font-bold">{g.group}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {g.daily.map((t) => <Chip key={t} strong>{t}</Chip>)}
                  {g.also?.map((t) => <Chip key={t}>{t}</Chip>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Proyectos */}
      <section id="proyectos" className="scroll-mt-20 border-t border-[var(--line-dark)]">
        <div className="mx-auto max-w-6xl px-[var(--gutter)] py-20">
          <Label>Proyectos destacados</Label>
          <h2 className="reveal mt-4 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">
            Qué problema había, qué construí y <span className="text-[var(--yellow)]">cómo lo resolví.</span>
          </h2>
          <p className="mt-4 max-w-2xl text-[var(--muted-dark)]">
            Los cuatro los diseñé y programé yo, de punta a punta: base de datos, backend, frontend, deploy y soporte.
          </p>

          <div className="mt-14 space-y-8">
            {CASES.map((c, i) => (
              <article key={c.id} id={c.id} className="reveal overflow-hidden rounded-3xl border border-[var(--line-dark)] bg-[var(--ink-2)]">
                <div className={`grid gap-0 ${c.image ? (c.image.phone ? "lg:grid-cols-[1fr_300px]" : "lg:grid-cols-[1.1fr_1fr]") : ""}`}>
                  <div className="p-7 md:p-10">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold text-[var(--yellow)]">0{i + 1}</span>
                      <Chip>{c.kind}</Chip>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-dark)]">
                        <span className="size-1.5 rounded-full bg-[#3ddc84]" /> {c.status}
                      </span>
                    </div>
                    <h3 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">{c.name}</h3>

                    <p className="mt-5 text-[0.72rem] font-medium uppercase tracking-[0.2em] text-[var(--muted-dark)]">El problema</p>
                    <p className="mt-2 leading-relaxed">{c.problem}</p>

                    <p className="mt-6 text-[0.72rem] font-medium uppercase tracking-[0.2em] text-[var(--muted-dark)]">Qué construí</p>
                    <ul className="mt-2 space-y-2 text-[var(--muted-dark)]">
                      {c.built.map((b) => (
                        <li key={b} className="flex gap-3"><span className="mt-2.5 h-px w-3 shrink-0 bg-[var(--yellow)]" />{b}</li>
                      ))}
                    </ul>

                    <p className="mt-6 text-[0.72rem] font-medium uppercase tracking-[0.2em] text-[var(--muted-dark)]">Decisiones técnicas</p>
                    <ul className="mt-2 space-y-2 text-[var(--muted-dark)]">
                      {c.decisions.map((b) => (
                        <li key={b} className="flex gap-3"><span className="mt-2.5 h-px w-3 shrink-0 bg-[var(--yellow)]" />{b}</li>
                      ))}
                    </ul>
                  </div>

                  {c.image && (
                    <div className={`relative flex items-center justify-center border-t border-[var(--line-dark)] bg-[var(--ink)] p-6 lg:border-l lg:border-t-0 ${c.image.phone ? "" : "lg:p-8"}`}>
                      <Image
                        src={c.image.src}
                        alt={c.image.alt}
                        width={c.image.width}
                        height={c.image.height}
                        sizes={c.image.phone ? "260px" : "(min-width: 1024px) 520px, 100vw"}
                        className={c.image.phone ? "h-auto w-[220px] rounded-[2rem] ring-8 ring-[#1d1d1d]" : "h-auto w-full rounded-xl ring-1 ring-[var(--line-dark)]"}
                      />
                    </div>
                  )}
                </div>

                {/* Cómo fluye el dato */}
                <div className="border-t border-[var(--line-dark)] px-7 py-6 md:px-10">
                  <p className="text-[0.72rem] font-medium uppercase tracking-[0.2em] text-[var(--muted-dark)]">Arquitectura</p>
                  <ol className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    {c.flow.map((f, k) => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="rounded-lg border border-[var(--line-dark)] bg-[var(--ink)] px-3 py-1.5">{f}</span>
                        {k < c.flow.length - 1 && <ArrowRight className="size-4 text-[var(--yellow)]" />}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col gap-5 border-t border-[var(--line-dark)] px-7 py-6 md:flex-row md:items-center md:justify-between md:px-10">
                  <div className="flex flex-wrap gap-2">
                    {c.facts.map((f) => <Chip key={f} strong>{f}</Chip>)}
                    {c.stack.map((s) => <Chip key={s}>{s}</Chip>)}
                  </div>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="link inline-flex shrink-0 items-center gap-2 font-semibold text-[var(--yellow)]">
                      Ver en vivo <ArrowUpRight className="size-4" />
                    </a>
                  ) : (
                    <span className="shrink-0 text-sm text-[var(--muted-dark)]">Sistema interno del cliente · demo en entrevista</span>
                  )}
                </div>
              </article>
            ))}
          </div>

          <p className="mt-10 text-[var(--muted-dark)]">
            Además: sistemas para Ecoservicios y un centro médico, y sitios y tiendas online para más de 20 marcas.{" "}
            <Link href="/#trabajos" className="link inline-flex items-center gap-1 text-[var(--cream)]">Ver todos los trabajos <ArrowUpRight className="size-4" /></Link>
          </p>
        </div>
      </section>

      {/* Cómo trabajo */}
      <section className="border-t border-[var(--line-dark)] bg-[var(--ink-2)]">
        <div className="mx-auto grid max-w-6xl gap-12 px-[var(--gutter)] py-20 lg:grid-cols-2">
          <div>
            <Label>Cómo trabajo</Label>
            <h2 className="reveal mt-4 text-3xl font-black tracking-tight md:text-5xl">Entiendo el negocio antes de escribir código.</h2>
          </div>
          <ul className="space-y-6">
            {[
              ["Del problema a producción", "Relevo cómo trabaja la gente que lo va a usar, diseño las pantallas con ellos, modelo la base de datos, desarrollo, publico y doy soporte."],
              ["IA como herramienta diaria", "Desarrollo con agentes de código (Claude Code) para construir y entregar más rápido, revisando y entendiendo cada cambio que entra."],
              ["Calidad que se puede comprobar", "Tests unitarios y end-to-end donde el error cuesta caro (datos de salud, aislamiento entre clientes), y decisiones documentadas en el repo."],
              ["Hablar con el cliente", "Cinco años de atención al cliente y ventas antes de programar: sé explicar lo técnico sin tecnicismos y escuchar lo que de verdad se necesita."],
            ].map(([t, d]) => (
              <li key={t} className="reveal border-l-2 border-[var(--yellow)] pl-5">
                <h3 className="font-bold">{t}</h3>
                <p className="mt-1 text-[var(--muted-dark)]">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Trayectoria */}
      <section className="border-t border-[var(--line-dark)]">
        <div className="mx-auto max-w-6xl px-[var(--gutter)] py-20">
          <Label>Trayectoria</Label>
          <ol className="mt-8 divide-y divide-[var(--line-dark)] border-y border-[var(--line-dark)]">
            {TIMELINE.map((t) => (
              <li key={t.what} className="reveal grid gap-2 py-7 md:grid-cols-[180px_1fr] md:gap-10">
                <p className="text-sm font-semibold text-[var(--yellow)]">{t.when}</p>
                <div>
                  <h3 className="text-xl font-bold">{t.what}</h3>
                  <p className="text-sm text-[var(--muted-dark)]">{t.where}</p>
                  <p className="mt-3 max-w-3xl text-[var(--muted-dark)]">{t.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-[var(--muted-dark)]">Idiomas: español nativo · inglés básico (en curso).</p>
        </div>
      </section>

      {/* Contacto */}
      <section className="border-t border-[var(--line-dark)] bg-[var(--yellow)] text-[var(--ink)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-[var(--gutter)] py-16 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-4xl font-black tracking-tight md:text-6xl">¿Hablamos?</h2>
            <p className="mt-3 max-w-xl text-lg">Respondo en el día. Si querés, te muestro cualquiera de estos sistemas funcionando en una llamada.</p>
          </div>
          <div className="flex flex-col gap-3 text-base font-semibold">
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Contacto desde tu portfolio")}`} className="inline-flex items-center gap-3 hover:underline"><Mail className="size-5" /> {SITE.email}</a>
            <a href={whatsappLink("Hola Jonathan, vi tu portfolio.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:underline"><MessageCircle className="size-5" /> {SITE.whatsappLabel}</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:underline"><Linkedin className="size-5" /> linkedin.com/in/graubergjonathan</a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--line-dark)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-[var(--gutter)] py-6 text-xs text-[var(--muted-dark)]">
          <span>© {new Date().getFullYear()} Jonathan Grauberg</span>
          <Link href="/" className="hover:text-[var(--cream)]">Webi Studio · webistudio.net</Link>
        </div>
      </footer>
    </main>
  )
}
