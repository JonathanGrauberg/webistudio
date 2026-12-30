"use client"

import { useEffect, useState } from "react"
import { ArrowRight, ClipboardCheck, Crown, MapPin, MessageCircle, ShieldCheck, UserRound, Wallet, Whistle } from "./icons"
import { ARKOS, CATS, GROUPS, INST, TEAMS, type Match } from "@/lib/arkos/data"
import { NEWS_SEED, ROLE_NAME, type News, type Role } from "@/lib/arkos/club"
import { CONFIG } from "@/lib/arkos/config"
import { useArkos } from "./store"
import { Badge, Bar, CountUp, Cup, Logo, Marca, Reveal, cx, delay, isArkos } from "./ui"

/* ---------- Encabezado y pie ---------- */
const LINKS: [string, string, string][] = [["#/", "El club", "home"], ["#/instalaciones", "Instalaciones", "inst"], ["#/novedades", "Novedades", "news"], ["#/inscripcion", "Inscribite", "insc"]]
/** Secciones que viven dentro de la solapa del torneo. */
const TORNEO: [string, string, string][] = [["#/torneo", "Posiciones", "torneo"], ["#/categorias", "Categorías", "cats"], ["#/equipos", "Equipos", "eq"], ["#/info", "Info", "info"]]

function PubHeader({ on }: { on: string }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10)
    f()
    window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  const links = LINKS.map(([h, t, k]) => (
    <a key={k} href={h} className={on === k ? "on" : ""}>
      {t}
    </a>
  ))
  return (
    <header className={cx("ph", scrolled && "scrolled")}>
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center gap-3 px-5 md:gap-6">
        <a href="#/" className="group flex items-center gap-3">
          <span className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
            <Logo />
          </span>
          <Marca className="text-[19px]" />
        </a>
        <nav className="pnav ml-auto hidden gap-1 md:flex">{links}</nav>
        <a className={cx("tlink ml-auto hidden sm:block md:ml-0", on === "torneo" && "on")} href="#/torneo">Torneo Grandeza</a>
        <a className="btn red cut ml-auto sm:ml-0" href="#/ingresar">
          Ingresar
        </a>
      </div>
      <nav className="pnav flex gap-0.5 overflow-x-auto border-t border-(--line) px-3 [scrollbar-width:none] md:hidden">{links}<a href="#/torneo" className={cx("sm:hidden!", on === "torneo" && "on")}>Torneo</a></nav>
    </header>
  )
}

function PubFoot() {
  return (
    <footer className="mt-[72px] border-t border-(--line) py-7">
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-5 text-[13px] text-(--mut)">
        <span>
          <b className="text-(--fg)">{CONFIG.CLUB_FULL}</b> · Un lugar de comienzo. De formación. De crecimiento.
        </span>
        <span>
          Plataforma por <b className="text-(--fg)">Webi Studio</b>
        </span>
      </div>
    </footer>
  )
}

export function PubLayout({ on, children }: { on: string; children: React.ReactNode }) {
  return (
    <>
      <PubHeader on={on} />
      {children}
      <PubFoot />
    </>
  )
}

const Wrap = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cx("mx-auto max-w-[1200px] px-5", className)}>{children}</div>

function SecHead({ title, right, h1 }: { title: string; right?: React.ReactNode; h1?: boolean }) {
  const H = h1 ? "h1" : "h2"
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-3">
      <H className="h-sec">{title}</H>
      {right}
    </Reveal>
  )
}

/* ---------- Novedades ---------- */
function useNews() {
  const { S } = useArkos()
  return [...S.news, ...NEWS_SEED] as News[]
}
function NewsCard({ n, i }: { n: News; i: number }) {
  return (
    <Reveal d={(i % 3) * 0.08}>
      <article className="ncard cut">
        {n.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={n.img} alt="" className="nimg" />
        ) : (
          <div className="nimg ph0" aria-hidden>
            <Logo size={44} />
          </div>
        )}
        <div className="grid gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="chip red cut cut-s">{n.tag}</span>
            <small className="mut text-xs">{n.date}</small>
          </div>
          <h3 className="d m-0 text-2xl leading-none font-extrabold">{n.title}</h3>
          <p className="mut m-0 text-sm">{n.body}</p>
        </div>
      </article>
    </Reveal>
  )
}
export function NewsSection() {
  const news = useNews().slice(0, 3)
  return (
    <section className="grid gap-6 pt-14">
      <SecHead title="Novedades" right={<a href="#/novedades" className="mut text-sm hover:text-(--fg)">Ver todas →</a>} />
      <div className="grid gap-3 md:grid-cols-3">
        {news.map((n, i) => (
          <NewsCard key={n.id} n={n} i={i} />
        ))}
      </div>
    </section>
  )
}
export function PNovedades() {
  const news = useNews()
  return (
    <PubLayout on="news">
      <Wrap>
        <section className="page grid gap-6 pt-14">
          <SecHead title="Novedades del club" h1 />
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {news.map((n, i) => (
              <NewsCard key={n.id} n={n} i={i} />
            ))}
          </div>
        </section>
      </Wrap>
    </PubLayout>
  )
}

/* ---------- Inicio ---------- */
function CatGrid() {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
      {CATS.map((c, i) => (
        <Reveal key={c} d={i * 0.05}>
          <a className="cat-tile cut" href={`#/cat/${c}`}>
            <small>Categoría</small>
            <span className="yr">{c}</span>
            <span className="go flex justify-between">
              <span>12 equipos · 3 grupos</span>
              <ArrowRight size={14} />
            </span>
          </a>
        </Reveal>
      ))}
    </div>
  )
}

function Ticker() {
  const { T } = useArkos()
  const items = CATS.flatMap((c) =>
    T.playoffs(c)
      .oro.qf.filter((m) => m.status === "fin")
      .slice(0, 2)
      .map((m) => ({ c, m })),
  )
  const row = (k: string) => (
    <div className="ticker-track" aria-hidden={k === "b"} key={k}>
      {items.map(({ c, m }) => (
        <span className="tk" key={k + m.id}>
          <span className="chip cut cut-s">{c}</span>
          <span className={cx(isArkos(m.home?.name) && "text-(--fg)")}>{m.home!.name}</span>
          <b>
            {m.h} - {m.a}
          </b>
          <span className={cx(isArkos(m.away?.name) && "text-(--fg)")}>{m.away!.name}</span>
          <span className="sep" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="ticker" aria-label="Últimos resultados de cuartos de final">
      <span className="chip red live cut cut-s z-[1] my-auto ml-5 mr-2 flex-none">Resultados</span>
      {row("a")}
      {row("b")}
    </div>
  )
}

export function PTorneoPronto() {
  return (
    <PubLayout on="torneo">
      <section className="hero">
        <div className="greca" />
        <Wrap>
          <div className="relative grid max-w-[760px] gap-5 pt-[72px] pb-24">
            <span className="eyebrow">Torneo Grandeza</span>
            <h1 className="fade-up">Próximamente<br /><em>22 al 25 de mayo 2027</em></h1>
            <p className="lead">Pronto publicamos las categorías, los clubes invitados y el fixture.</p>
            <div><a className="btn ghost cut" href="#/">Volver al inicio</a></div>
          </div>
        </Wrap>
      </section>
    </PubLayout>
  )
}

export function PHome() {
  const { T } = useArkos()
  const finals = CATS.map((c) => ({ c, f: T.playoffs(c).oro.f }))
  const totalM = CATS.reduce((s, c) => s + T.allMatches(c).filter((m) => m.status === "fin").length, 0)
  const stats: [number, string][] = [[CATS.length, "Categorías"], [CATS.length * 12, "Equipos"], [INST.length, "Instituciones"], [totalM, "Partidos jugados"]]
  const insts = INST.filter((n) => n !== ARKOS)
  const half = Math.ceil(insts.length / 2)

  return (
    <PubLayout on="torneo">
      <section className="hero">
        <div className="greca" />
        <Wrap>
          <div className="relative grid max-w-[760px] gap-[22px] pt-[72px] pb-16">
            <span className="eyebrow fade-up" style={delay(0.05)}>
              Edición 2026 · Paraná – Santa Fe
            </span>
            <h1>
              <span className="ln">
                <span>Torneo</span>
              </span>
              <span className="ln">
                <span>Grandeza</span>
              </span>
            </h1>
            <p className="fade-up m-0 max-w-[52ch] text-[17px] text-[#c9c9cf]" style={delay(0.35)}>
              Posiciones, partidos y llaves de todas las categorías, actualizados en el momento desde la cancha.
            </p>
            <div className="fade-up mt-1.5 flex flex-wrap gap-2.5" style={delay(0.5)}>
              {stats.map(([n, l]) => (
                <div className="stat cut" key={l}>
                  <b>
                    <CountUp to={n} />
                  </b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
            <div className="fade-up flex flex-wrap gap-2.5" style={delay(0.65)}>
              <a className="btn red cut" href="#/categorias">
                Ver categorías <ArrowRight size={16} className="arr" />
              </a>
              <a className="btn ghost cut" href="#/info">
                Reglamento y canchas
              </a>
            </div>
          </div>
        </Wrap>
      </section>
      <Ticker />

      <Wrap>
        <section className="grid gap-6 pt-14">
          <SecHead title="Finales Copa de Oro" right={<span className="chip red live cut cut-s">Domingo 20/12</span>} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(330px,1fr))]">
            {finals.map(({ c, f }, i) => (
              <Reveal key={c} d={(i % 3) * 0.08}>
                <a className="fcard cut" href={`#/cat/${c}/final`}>
                  <div className="d flex items-center justify-between text-xs font-bold tracking-[.14em] text-(--mut)">
                    <span>
                      Cat. <b className="text-(--fg)">{c}</b> · Cancha {f.cancha}
                    </span>
                    <span>{f.time} hs</span>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
                    <span className={cx("tm", isArkos(f.home?.name) && "text-white")}>
                      <Badge name={f.home?.name} />
                      <span>{f.home?.name}</span>
                    </span>
                    <span className="vs-x">VS</span>
                    <span className={cx("tm r", isArkos(f.away?.name) && "text-white")}>
                      <Badge name={f.away?.name} />
                      <span>{f.away?.name}</span>
                    </span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="grid gap-6 pt-14">
          <SecHead title="Categorías" right={<span className="mut">Elegí una para ver grupos, partidos y fase final</span>} />
          <CatGrid />
        </section>
      </Wrap>

      <section className="grid grid-cols-1 gap-3.5 pt-16">
        <Wrap>
          <SecHead title={`${INST.length} instituciones`} right={<a href="#/equipos" className="mut text-sm hover:text-(--fg)">Ver todas →</a>} />
        </Wrap>
        {[insts.slice(0, half), insts.slice(half)].map((list, k) => (
          <div className={cx("marquee", k === 1 && "rev")} key={k}>
            {["a", "b"].map((x) => (
              <div className="marquee-track" key={x} aria-hidden={x === "b"}>
                {list.map((n) => (
                  <span key={x + n} className="cut flex flex-none items-center gap-3 bg-(--s1) py-2.5 pr-5 pl-2.5 font-semibold">
                    <Badge name={n} />
                    {n}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </section>
    </PubLayout>
  )
}

export function PCats() {
  return (
    <PubLayout on="cats">
      <Wrap>
        <section className="page grid gap-6 pt-14">
          <SecHead title="Categorías" h1 />
          <CatGrid />
        </section>
      </Wrap>
    </PubLayout>
  )
}

/* ---------- Categoría ---------- */
const TABS: [string, string][] = [["grupos", "Grupos"], ["partidos", "Partidos"], ["final", "Fase final"], ["goleadores", "Goleadores"]]

function MatchRow({ m, label }: { m: Match; label: string }) {
  const fin = m.status === "fin"
  const hw = fin && (m.phase === "G" ? m.h! > m.a! : m.winner === m.home)
  const aw = fin && (m.phase === "G" ? m.a! > m.h! : m.winner === m.away)
  return (
    <div className="mrow cut">
      <div className="meta">
        <b>{m.time} hs</b>Cancha {m.cancha} · {label}
      </div>
      <span className={cx("tm r", hw ? "win" : aw && "lose")}>
        <Badge name={m.home?.name} />
        <span>{m.home?.name}</span>
      </span>
      <span className="score cut cut-s">
        {fin ? `${m.h} - ${m.a}` : "vs"}
        {fin && m.ph != null && m.h === m.a && (
          <small>
            ({m.ph}-{m.pa} pen)
          </small>
        )}
      </span>
      <span className={cx("tm", aw ? "win" : hw && "lose")}>
        <Badge name={m.away?.name} />
        <span>{m.away?.name}</span>
      </span>
      <span className="st justify-self-end">{fin ? <span className="chip cut cut-s">Final</span> : <span className="chip red live cut cut-s">Programado</span>}</span>
    </div>
  )
}

function BTeam({ m, side }: { m: Match; side: "h" | "a" }) {
  const t = side === "h" ? m.home : m.away
  if (!t)
    return (
      <div className="bt l">
        <Badge />
        <span>A definir</span>
        <b />
      </div>
    )
  const fin = m.status === "fin"
  const w = fin && m.winner === t
  return (
    <div className={cx("bt", fin && (w ? "w" : "l"))}>
      <Badge name={t.name} />
      <span>{t.name}</span>
      <b>
        {fin ? (side === "h" ? m.h : m.a) : ""}
        {fin && m.h === m.a && <small>({side === "h" ? m.ph : m.pa})</small>}
      </b>
    </div>
  )
}

export function PCat({ cat, tab, sub }: { cat: number; tab: string; sub?: string }) {
  const { T } = useArkos()
  let body: React.ReactNode
  if (tab === "grupos") {
    const { tb } = T.tables(cat)
    body = (
      <>
        <div className="flex flex-wrap gap-4 text-[13px] text-(--mut)">
          <span className="flex items-center gap-1.5">
            <i className="inline-block size-2.5 bg-(--red)" />
            Clasifican a Copa de Oro
          </span>
          <span>Los 2 mejores terceros también van a Oro</span>
          <span>El resto juega Copa de Plata</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {GROUPS.map((g, gi) => (
            <Reveal key={g} d={gi * 0.1} className="cut min-w-0 bg-(--s1)">
              <div className="flex items-center justify-between px-[18px] pt-4 pb-2.5">
                <h3 className="gname">Grupo {g}</h3>
                <span className="chip cut cut-s">Finalizado</span>
              </div>
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      {["#", "Equipo", "PJ", "PG", "PE", "PP", "GF", "GC", "DG", "Pts"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tb[g].map((r, i) => (
                      <tr key={r.t.id} className={cx(i < 2 && "q1", isArkos(r.t.name) && "me")}>
                        <td className="pos">{i + 1}</td>
                        <td>
                          <span className="flex items-center gap-2.5 font-semibold whitespace-nowrap">
                            <Badge name={r.t.name} />
                            {r.t.name}
                          </span>
                        </td>
                        <td>{r.pj}</td>
                        <td>{r.pg}</td>
                        <td>{r.pe}</td>
                        <td>{r.pp}</td>
                        <td>{r.gf}</td>
                        <td>{r.gc}</td>
                        <td>{(r.gf - r.gc > 0 ? "+" : "") + (r.gf - r.gc)}</td>
                        <td className="pts">{r.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          ))}
        </div>
      </>
    )
  } else if (tab === "partidos") {
    const ms = T.allMatches(cat).filter((m) => m.status !== "tbd")
    const days = [...new Set(ms.map((m) => m.day))]
    const lab = (m: Match) =>
      m.phase === "G" ? `Grupo ${m.group}` : m.id.includes("-P-") ? `Plata · ${m.phase === "SF" ? "Semi" : "Final"}` : `Oro · ${{ QF: "Cuartos", SF: "Semi", F: "Final" }[m.phase as "QF"]}`
    body = days.map((d) => (
      <div key={d}>
        <div className="mday">{d}</div>
        <div className="grid gap-1.5">
          {ms
            .filter((m) => m.day === d)
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((m, i) => (
              <Reveal key={m.id} d={Math.min(i, 6) * 0.04}>
                <MatchRow m={m} label={lab(m)} />
              </Reveal>
            ))}
        </div>
      </div>
    ))
  } else if (tab === "final") {
    const p = T.playoffs(cat)
    const cup = sub === "plata" ? "plata" : "oro"
    const cols: [string, Match[]][] =
      cup === "oro"
        ? [["Cuartos de final", p.oro.qf], ["Semifinal", p.oro.sf], ["Final", [p.oro.f]]]
        : [["Semifinal", p.plata.sf], ["Final", [p.plata.f]]]
    body = (
      <>
        <div className="flex gap-2">
          <a className={cx("btn sm cut", cup === "oro" && "red")} href={`#/cat/${cat}/final/oro`}>
            Copa de Oro
          </a>
          <a className={cx("btn sm cut", cup === "plata" && "red")} href={`#/cat/${cat}/final/plata`}>
            Copa de Plata
          </a>
        </div>
        <div className="bracket" style={{ "--cols": cols.length } as React.CSSProperties} key={cup}>
          {cols.map(([t, ms], i) => {
            const last = i === cols.length - 1
            return (
              <div className="bcol" key={t}>
                <h4>{t}</h4>
                {last && (
                  <div className="cup">
                    <Cup /> Copa de {cup === "oro" ? "Oro" : "Plata"}
                  </div>
                )}
                {ms.map((m, j) => (
                  <div key={m.id} className={cx("bm cut fade-up", last && "bfinal")} style={delay(i * 0.18 + j * 0.06)}>
                    <div className="bm-meta">
                      {m.day.split(" ")[0]} {m.time} · Cancha {m.cancha}
                    </div>
                    <BTeam m={m} side="h" />
                    <BTeam m={m} side="a" />
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </>
    )
  } else {
    const sc = T.scorers(cat).slice(0, 10)
    const max = sc[0]?.g || 1
    body = (
      <div className="grid max-w-[760px] gap-1.5">
        {sc.map((s, i) => (
          <Reveal key={s.name + s.team} d={i * 0.05}>
            <div className={cx("srow cut", i === 0 && "top")}>
              <span className="rk">{i + 1}</span>
              <span>
                <b className="block">{s.name}</b>
                <small className="mut">{s.team}</small>
              </span>
              <Bar pct={(s.g / max) * 100} />
              <span className="g">{s.g}</span>
            </div>
          </Reveal>
        ))}
      </div>
    )
  }
  return (
    <PubLayout on="cats">
      <section className="cat-hero">
        <div className="greca" />
        <Wrap className="relative grid gap-[18px] pt-10">
          <div className="cat-switch flex flex-wrap gap-1.5">
            {CATS.map((c) => (
              <a key={c} className={cx("cut cut-s", c === cat && "on")} href={`#/cat/${c}/${tab}`}>
                {c}
              </a>
            ))}
          </div>
          <div className="page">
            <span className="eyebrow">Torneo Grandeza 2026</span>
            <h1 className="d m-0 text-[clamp(44px,7vw,84px)] leading-[.9] font-black">Categoría {cat}</h1>
          </div>
          <nav className="tabs">
            {TABS.map(([k, t]) => (
              <a key={k} href={`#/cat/${cat}/${k}`} className={k === tab ? "on" : ""}>
                {t}
              </a>
            ))}
          </nav>
        </Wrap>
      </section>
      <Wrap>
        <section className="page grid gap-6 pt-10" key={tab + sub}>
          {body}
        </section>
      </Wrap>
    </PubLayout>
  )
}

/* ---------- Instituciones ---------- */
export function PEquipos() {
  const cnt: Record<string, number[]> = {}
  for (const c of CATS) for (const t of TEAMS[c].teams) (cnt[t.name] ||= []).push(c)
  const list = Object.keys(cnt).sort((a, b) => a.localeCompare(b, "es"))
  return (
    <PubLayout on="eq">
      <Wrap>
        <section className="page grid gap-6 pt-14">
          <SecHead title="Instituciones" h1 right={<span className="mut">{list.length} instituciones · {CATS.length * 12} equipos</span>} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-2.5">
            {list.map((n, i) => (
              <Reveal key={n} d={(i % 6) * 0.04}>
                <div className={cx("cut flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-(--s2)", isArkos(n) ? "bg-(--red3)" : "bg-(--s1)")}>
                  <Badge name={n} lg />
                  <div>
                    <b className="block">{n}</b>
                    <small className="mut text-[13px]">
                      {cnt[n].length} categoría{cnt[n].length > 1 ? "s" : ""}: {cnt[n].join(", ")}
                    </small>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </Wrap>
    </PubLayout>
  )
}

/* ---------- Información ---------- */
export function PInfo() {
  const { setModal } = useArkos()
  const fields = [[20, 20], [230, 20], [440, 20], [20, 170], [230, 170], [440, 170]]
  return (
    <PubLayout on="info">
      <Wrap>
        <section className="page grid gap-6 pt-14">
          <SecHead title="Información" h1 />
          <div className="grid gap-3.5 md:grid-cols-2">
            <Reveal className="icard cut">
              <span className="eyebrow flex items-center gap-2">
                <Whistle size={14} /> Reglamento
              </span>
              <h3>Cómo se juega</h3>
              <ul>
                <li>Partido ganado 3 puntos, empatado 1, perdido 0.</li>
                <li>Desempate: diferencia de gol, goles a favor y sorteo.</li>
                <li>Los 2 primeros de cada grupo y los 2 mejores terceros juegan la Copa de Oro.</li>
                <li>El resto juega la Copa de Plata.</li>
                <li>En eliminación directa, si hay empate se define por penales.</li>
                <li>Dos tiempos de 20 minutos, cambios ilimitados.</li>
              </ul>
            </Reveal>
            <Reveal className="icard cut" d={0.08}>
              <span className="eyebrow flex items-center gap-2">
                <ShieldCheck size={14} /> Generada desde el sistema
              </span>
              <h3>Lista de buena fe</h3>
              <p className="mut m-0">Se arma sola con los jugadores cargados por cada institución. No hace falta subir PDFs.</p>
              <button className="btn red cut justify-self-start" onClick={() => setModal({ kind: "buenafe" })}>
                Ver lista de Arkos 2013 <ArrowRight size={16} className="arr" />
              </button>
            </Reveal>
            <Reveal className="icard cut" d={0.12}>
              <span className="eyebrow flex items-center gap-2">
                <MapPin size={14} /> Predio
              </span>
              <h3>Mapa de canchas</h3>
              <svg viewBox="0 0 650 330" role="img" aria-label="Mapa con 6 canchas en dos filas, ingreso y buffet" className="h-auto w-full">
                <rect x="0" y="0" width="650" height="330" fill="#0f2a1a" />
                {fields.map(([x, y], i) => (
                  <g key={i}>
                    <rect className="field" x={x} y={y} width="190" height="130" fill="#1d5a35" stroke="#fff" strokeWidth="2" />
                    <line x1={x + 95} y1={y} x2={x + 95} y2={y + 130} stroke="#fff" strokeWidth="1.5" opacity=".7" />
                    <circle cx={x + 95} cy={y + 65} r="16" fill="none" stroke="#fff" strokeWidth="1.5" opacity=".7" />
                    <text x={x + 12} y={y + 30} fontSize="26" fill="#fff" fontWeight="800" style={{ fontFamily: "var(--d)" }}>
                      {i + 1}
                    </text>
                  </g>
                ))}
                <rect x="20" y="306" width="120" height="18" fill="var(--red)" />
                <text x="30" y="320" fontSize="13" fill="var(--on)" fontWeight="800" style={{ fontFamily: "var(--d)" }}>INGRESO</text>
                <rect x="530" y="306" width="100" height="18" fill="#2b2b31" />
                <text x="545" y="320" fontSize="13" fill="#fff" fontWeight="800" style={{ fontFamily: "var(--d)" }}>BUFFET</text>
              </svg>
            </Reveal>
            <Reveal className="icard cut" d={0.16}>
              <span className="eyebrow flex items-center gap-2">
                <MessageCircle size={14} /> Contacto
              </span>
              <h3>Organización</h3>
              <p className="mut m-0">Arkos Fútbol Club · Paraná, Entre Ríos</p>
              <p className="d m-0 text-xl font-bold tracking-[.04em]">WhatsApp {CONFIG.WHATSAPP}</p>
            </Reveal>
          </div>
        </section>
      </Wrap>
    </PubLayout>
  )
}

/* ---------- Ingreso ---------- */
const ROLES: [Role, typeof Crown, string, string][] = [
  ["presidencia", Crown, "Presidencia", "Tablero del club y convenios con AFA y otros clubes"],
  ["admin", Wallet, "Administración", "Inscriptos, cuotas, base de datos e indumentaria"],
  ["coord", ClipboardCheck, "Coordinación", "Supervisión de entrenadores, asistencias y planificaciones"],
  ["coach", Whistle, "Entrenador", "Asistencia, planificación, partidos y citaciones"],
  ["jugador", UserRound, "Familia / Jugador", "Ficha, cuota, asistencia, partidos e indumentaria"],
]
export function PLogin() {
  const { set, go, toast } = useArkos()
  const login = (r: Role) => {
    set((s) => ({ ...s, role: r }))
    go("#/panel")
    toast("Entraste como " + ROLE_NAME[r][0])
  }
  return (
    <PubLayout on="">
      <section className="relative grid min-h-[calc(100vh-100px)] place-items-center overflow-hidden px-5 py-10">
        <div className="greca" />
        <div className="lcard cut cut-l page relative grid w-full max-w-[520px] gap-[18px] bg-(--s1) p-[clamp(20px,6vw,34px)]">
          <div className="flex items-center gap-3.5">
            <Logo size={48} />
            <div>
              <span className="eyebrow">Sistema del club</span>
              <h1 className="d m-0 text-[clamp(32px,10vw,44px)] leading-[.9] font-black">Ingresar</h1>
            </div>
          </div>
          <p className="mut m-0">{CONFIG.DEMO ? "En esta demo no hace falta contraseña. Elegí cómo querés entrar para ver el sistema desde cada rol." : "Elegí cómo querés ingresar."}</p>
          <div className="grid gap-2.5">
            {ROLES.map(([k, Icon, t, d], i) => (
              <button key={k} className="role cut fade-up" style={delay(0.15 + i * 0.08)} onClick={() => login(k)}>
                <span className="ico cut cut-s">
                  <Icon size={20} />
                </span>
                <span className="min-w-0">
                  <b>{t}</b>
                  <small>{d}</small>
                </span>
                <ArrowRight size={22} className="arr" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </PubLayout>
  )
}
