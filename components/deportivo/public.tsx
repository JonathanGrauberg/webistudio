"use client"

import { useEffect, useRef, useState } from "react"
import { CLUBS, CURSOS, DOCS, baseDocs, inscriptosOf, scoreOf, money, moneyM, type Club } from "@/lib/deportivo/data"
import { useDep } from "./store"
import { CountUp, Crest, Imagotipo, Isotipo, Pitch, Reveal, ScoreChip, cx, delay } from "./ui"
import { Ico } from "./icons"

const A = "/demo/oxymoron-deportivo"
const NAVP: [string, string][] = [["", "Inicio"], ["clubes", "Clubes"], ["capacitacion", "Capacitación"]]

function PubHeader({ on }: { on: string }) {
  const { go } = useDep()
  const [sc, setSc] = useState(false)
  useEffect(() => {
    const f = () => setSc(window.scrollY > 8)
    f()
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  return (
    <header className={cx("ph", sc && "scrolled")}>
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <a href="#/" className="flex items-center gap-3" aria-label="Oxymoron Deportivo">
          <Imagotipo h={22} />
          <span className="hidden h-5 w-px bg-[var(--line)] sm:block" />
          <span className="eyebrow hidden sm:block">Deportivo</span>
        </a>
        <nav className="pnav hidden items-center md:flex">
          {NAVP.map(([k, l]) => (
            <a key={k} href={"#/" + k} className={on === k ? "on" : ""}>
              {l}
            </a>
          ))}
        </nav>
        <button className="btn sm" onClick={() => go("#/ingresar")}>
          Ingresar al sistema <span className="arr"><Ico n="arrow" size={15} /></span>
        </button>
      </div>
      <nav className="pnav wrap flex gap-1 overflow-x-auto pb-2 md:hidden">
        {NAVP.map(([k, l]) => (
          <a key={k} href={"#/" + k} className={on === k ? "on" : ""}>
            {l}
          </a>
        ))}
      </nav>
    </header>
  )
}

function PubFoot() {
  return (
    <footer className="dark">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Imagotipo white h={26} />
          <p className="mut max-w-sm text-[14px]">
            Profesionalizamos la gestión de clubes y entidades deportivas sin perder su carácter amateur. Feel Smart.
          </p>
        </div>
        <div className="grid content-start gap-2 text-[14px]">
          <span className="eyebrow mb-1">Navegar</span>
          {NAVP.map(([k, l]) => (
            <a key={k} href={"#/" + k} className="mut transition-colors hover:text-white">
              {l}
            </a>
          ))}
          <a href="#/ingresar" className="mut transition-colors hover:text-white">Ingresar al sistema</a>
        </div>
        <div className="grid content-start gap-2 text-[14px]">
          <span className="eyebrow mb-1">Oxymoron</span>
          <a href="https://oxymoron.com.ar" className="mut transition-colors hover:text-white">oxymoron.com.ar</a>
          <a href="https://legal.oxymoron.com.ar" className="mut transition-colors hover:text-white">legal.oxymoron.com.ar</a>
          <span className="mut">info@oxymoron.com.ar</span>
        </div>
      </div>
      <div className="wrap border-t border-white/10 py-5 text-[12.5px] text-white/45">
        Demo con datos de ejemplo · Clubes y personas ficticios · Desarrollado por Webi Studio
      </div>
    </footer>
  )
}

export function PubLayout({ on, children }: { on: string; children: React.ReactNode }) {
  return (
    <>
      <PubHeader on={on} />
      <main className="page">{children}</main>
      <PubFoot />
    </>
  )
}

function SecHead({ eyebrow, title, right, h1 }: { eyebrow: string; title: string; right?: React.ReactNode; h1?: boolean }) {
  const H = h1 ? "h1" : "h2"
  return (
    <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-5">
      <div className="grid gap-4">
        <span className="eyebrow">{eyebrow}</span>
        <H className="h-sec max-w-2xl">{title}</H>
      </div>
      {right}
    </div>
  )
}

export function ClubCard({ c }: { c: Club }) {
  const sc = scoreOf(baseDocs(c.id))
  return (
    <div className="club-card">
      <div className="flex items-start gap-3.5">
        <Crest club={c} lg />
        <div className="min-w-0">
          <h3>{c.name}</h3>
          <p className="mut text-[13px]">{c.city} · desde {c.since}</p>
        </div>
      </div>
      <p className="text-[14px]">{c.sports}</p>
      <div className="kv">
        <div><small>Socios</small><b className="num">{c.socios}</b></div>
        <div><small>Cuota</small><b className="num">{money(c.cuota)}</b></div>
        <div><small>Orden</small><b className="num">{sc}</b></div>
      </div>
      <div className="flex items-center justify-between">
        <span className="chip">{c.etapa}</span>
        <ScoreChip n={sc} />
      </div>
    </div>
  )
}

const SERVICES = [
  {
    ico: "check",
    t: "Relevamiento",
    p: "Un diagnóstico completo del club: cómo está hoy en lo legal, lo administrativo y lo deportivo.",
    li: ["Personería, estatuto y libros", "Balance, fiscal y padrón de socios", "Seguros, aptos y habilitaciones"],
  },
  {
    ico: "gear",
    t: "Gestión",
    p: "Ordenamos la administración y acompañamos la implementación, con indicadores claros para la comisión.",
    li: ["Cobranza de cuotas y morosidad", "Protocolos y procedimientos", "Sponsors, subsidios y convenios"],
  },
  {
    ico: "book",
    t: "Capacitación",
    p: "Herramientas de administración para dirigentes que, por lo general, no tuvieron formación técnica para el cargo.",
    li: ["Cursos para comisiones directivas", "Talleres de finanzas y estatutos", "Acompañamiento post-curso"],
  },
]

export function PHome() {
  const { go } = useDep()
  const hero = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    const f = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (hero.current) hero.current.style.transform = `translate3d(0, ${Math.min(window.scrollY, 900) * 0.28}px, 0)`
      })
    }
    window.addEventListener("scroll", f, { passive: true })
    return () => {
      window.removeEventListener("scroll", f)
      cancelAnimationFrame(raf)
    }
  }, [])
  const socios = CLUBS.reduce((s, c) => s + c.socios, 0)
  const avg = Math.round(CLUBS.reduce((s, c) => s + scoreOf(baseDocs(c.id)), 0) / CLUBS.length)
  const track = CLUBS.concat(CLUBS)
  return (
    <PubLayout on="">
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={hero} className="hero-img" src={`${A}/hero.webp`} alt="" />
        <Pitch className="pitch" />
        <div className="wrap grid gap-10 py-20 md:py-28 lg:py-32">
          <div className="grid max-w-3xl gap-7">
            <span className="eyebrow fade-up" style={{ ...delay(0.05), color: "rgba(255,255,255,.6)" }}>Oxymoron · Gestión de entidades deportivas</span>
            <h1>
              <span className="ln"><span>Clubes ordenados.</span></span>
              <span className="ln"><span>Deporte que crece.</span></span>
            </h1>
            <p className="fade-up max-w-xl text-[17px] text-white/75" style={delay(0.45)}>
              Profesionalizamos la gestión de clubes y entidades deportivas sin perder su espíritu amateur: administración, documentación, cuotas y financiamiento, todo en un mismo lugar.
            </p>
            <div className="fade-up flex flex-wrap gap-3" style={delay(0.6)}>
              <button className="btn light" onClick={() => go("#/ingresar")}>
                Ver el sistema <span className="arr"><Ico n="arrow" size={16} /></span>
              </button>
              <a className="btn line-w" href="#/clubes">Clubes que acompañamos</a>
            </div>
          </div>
          <div className="fade-up flex flex-wrap gap-x-10 gap-y-5" style={delay(0.8)}>
            <div className="stat"><b><CountUp to={CLUBS.length} /></b><span>clubes en el programa</span></div>
            <div className="stat"><b><CountUp to={socios} format={(n) => Math.round(n).toLocaleString("es-AR")} /></b><span>socios ordenados</span></div>
            <div className="stat"><b><CountUp to={avg} /></b><span>puntaje promedio de relevamiento</span></div>
            <div className="stat"><b><CountUp to={CURSOS.length} /></b><span>cursos para dirigentes</span></div>
          </div>
        </div>
      </section>

      <div className="border-b border-[var(--line)] py-4">
        <div className="marquee" aria-hidden>
          <div className="marquee-track">
            {track.map((c, i) => (
              <span className="tk" key={i}>
                <i />
                <b>{c.name}</b>
                {c.city}
              </span>
            ))}
          </div>
          <div className="marquee-track">
            {track.map((c, i) => (
              <span className="tk" key={i}>
                <i />
                <b>{c.name}</b>
                {c.city}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="wrap py-20 md:py-28">
        <SecHead eyebrow="Qué hacemos" title="Tres servicios para que el club funcione como una institución." />
        <div className="grid gap-5 md:grid-cols-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.t} d={i * 0.08} className="svc">
              <Isotipo size={150} className="gear" />
              <span className="ico"><Ico n={s.ico} size={22} /></span>
              <h3>{s.t}</h3>
              <p className="mut text-[14.5px]">{s.p}</p>
              <ul>
                {s.li.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="dark">
        <div className="wrap py-20 md:py-28">
          <div className="reveal mb-12 grid gap-4">
            <span className="eyebrow">Cómo trabajamos</span>
            <h2 className="h-sec max-w-2xl">De un club que depende de personas, a uno que funciona solo.</h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl bg-white/15 md:grid-cols-3">
            {[
              ["Relevamos", "Medimos el estado real del club con una checklist de 12 puntos y le ponemos un puntaje de orden."],
              ["Ordenamos", "Armamos protocolos, regularizamos documentación y ponemos la cobranza en un sistema único."],
              ["Dejamos autonomía", "Capacitamos a la comisión y buscamos financiamiento, para que el club siga solo."],
            ].map(([t, p], i) => (
              <Reveal key={t} d={i * 0.1} className="grid content-start gap-3 bg-[var(--ink)] p-8">
                <span className="text-[13px] font-semibold tracking-[0.2em] text-white/40">ETAPA {i + 1}</span>
                <h3 className="text-[26px]">{t}</h3>
                <p className="mut text-[14.5px]">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <SecHead
          eyebrow="Clubes"
          title="Entidades que ya trabajan con nosotros."
          right={<a href="#/clubes" className="btn ghost sm">Ver todos <span className="arr"><Ico n="arrow" size={15} /></span></a>}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUBS.slice(0, 3).map((c, i) => (
            <Reveal key={c.id} d={i * 0.08}>
              <ClubCard c={c} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap pb-24">
        <Reveal className="relative grid gap-6 overflow-hidden rounded-[28px] bg-[var(--ink)] p-8 text-white md:p-14">
          <Isotipo white size={320} className="absolute -right-16 -top-16 opacity-[0.07]" />
          <span className="eyebrow">Probá el sistema</span>
          <h2 className="h-sec max-w-xl">Entrá como equipo Oxymoron o como dirigente de un club.</h2>
          <p className="mut max-w-lg">La demo funciona de verdad: podés cambiar el estado del relevamiento, registrar pagos, inscribir clubes a cursos y mover proyectos de etapa.</p>
          <div><a href="#/ingresar" className="btn light">Ingresar a la demo <span className="arr"><Ico n="arrow" size={16} /></span></a></div>
        </Reveal>
      </section>
    </PubLayout>
  )
}

export function PClubs() {
  return (
    <PubLayout on="clubes">
      <section className="wrap py-16 md:py-24">
        <SecHead h1 eyebrow="Clubes" title="Los clubes que acompañamos, y en qué etapa están." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUBS.map((c, i) => (
            <Reveal key={c.id} d={(i % 3) * 0.08}>
              <ClubCard c={c} />
            </Reveal>
          ))}
        </div>
        <p className="mut mt-8 text-[13px]">
          El "orden" es el puntaje del relevamiento de 12 puntos ({DOCS.length} controles legales, administrativos y deportivos). Se actualiza en el sistema.
        </p>
      </section>
    </PubLayout>
  )
}

export function PCursos() {
  const { S, go } = useDep()
  return (
    <PubLayout on="capacitacion">
      <section className="wrap py-16 md:py-24">
        <SecHead
          h1
          eyebrow="Capacitación"
          title="Formación para quienes conducen el club."
          right={<button className="btn ghost sm" onClick={() => go("#/ingresar")}>Inscribir a mi club <span className="arr"><Ico n="arrow" size={15} /></span></button>}
        />
        <div>
          {CURSOS.map((c, i) => {
            const n = inscriptosOf(S, c).length
            return (
              <Reveal key={c.id} d={i * 0.05} className="curso">
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <div className="grid gap-1.5">
                  <h3>{c.name}</h3>
                  <p className="mut text-[14px]">{c.desc}</p>
                  <p className="mut text-[13px]">{c.clases} clases · {c.modalidad} · Docente: {c.docente}</p>
                </div>
                <div className="grid justify-items-end gap-1.5 text-right">
                  <span className="chip ink">{c.inicio}</span>
                  <span className="mut text-[13px]">{n} clubes inscriptos</span>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>
    </PubLayout>
  )
}

export function PLogin() {
  const { S, set, go, toast } = useDep()
  const enter = (role: "admin" | "dirigente") => {
    set((s) => ({ ...s, role }))
    toast(role === "admin" ? "Ingresaste como equipo Oxymoron" : "Ingresaste como dirigente de Club Atlético Ribera")
    go("#/panel")
  }
  void S
  return (
    <PubLayout on="">
      <section className="wrap grid gap-10 py-16 md:grid-cols-[1fr_1fr] md:py-24">
        <div className="grid content-start gap-5">
          <span className="eyebrow">Sistema de gestión</span>
          <h1 className="h-sec">Un solo lugar para todo el club.</h1>
          <p className="mut max-w-md">Elegí cómo querés entrar. Es una demo con datos de ejemplo: nada de lo que hagas se envía a ningún lado.</p>
        </div>
        <div className="grid content-start gap-3">
          <button className="role" onClick={() => enter("admin")}>
            <span className="ico"><Ico n="gear" size={22} /></span>
            <span>
              <b>Equipo Oxymoron</b>
              <small>Métricas de todos los clubes, relevamiento, cobranza, cursos y proyectos</small>
            </span>
            <span className="arr"><Ico n="arrow" size={18} /></span>
          </button>
          <button className="role" onClick={() => enter("dirigente")}>
            <span className="ico"><Ico n="club" size={22} /></span>
            <span>
              <b>Dirigente de club</b>
              <small>La comisión directiva de Club Atlético Ribera: socios, cuotas y documentación</small>
            </span>
            <span className="arr"><Ico n="arrow" size={18} /></span>
          </button>
        </div>
      </section>
    </PubLayout>
  )
}

export { moneyM }
