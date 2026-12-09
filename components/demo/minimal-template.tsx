import { Jost } from "next/font/google"
import { ArrowRight, Camera, Instagram, MessageCircle, Star } from "lucide-react"
import type { DemoClinic } from "@/lib/demos"
import type { DemoPhotoSlot } from "@/lib/demos/types"
import { SITE, whatsappLink } from "@/lib/site"
import { Booking, BookButton } from "./booking"
import { CompareSlider, DemoMotion, DemoVideo, ReviewRotator } from "./effects"

// Estética "minimal": sans fina y espaciada, líneas rectas, blanco y madera.
// Pensada para negocios donde el protagonista es el lugar (salón, spa, estudio).
const sans = Jost({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-demo-sans",
  display: "swap",
})

function Photo({ slot, className = "", priority = false }: { slot: DemoPhotoSlot; className?: string; priority?: boolean }) {
  if (slot.src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={slot.src}
        alt={slot.label}
        className={`h-full w-full object-cover ${className}`}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
    )
  }
  // Sin foto: un espacio que dice claramente que ahí va la suya
  return (
    <div
      className={`d-photo flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center ${className}`}
      role="img"
      aria-label={`Aquí va tu foto: ${slot.label}`}
    >
      <Camera className="size-7 stroke-[1.2] opacity-60" />
      <span className="text-sm font-normal uppercase tracking-[0.22em]">Aquí va tu foto</span>
      <span className="text-xs opacity-70">{slot.label}</span>
    </div>
  )
}

function Label({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-[0.7rem] font-normal uppercase tracking-[0.32em] ${light ? "opacity-70" : "text-[var(--d-accent)]"}`}>
      {children}
    </p>
  )
}

const delay = (s: number) => ({ "--d-delay": `${s}s` }) as React.CSSProperties

export function MinimalTemplate({ demo }: { demo: DemoClinic }) {
  const t = demo.theme
  const h = demo.hero
  const ab = demo.about
  const main = demo.locations[0]
  const wa = `https://wa.me/${demo.contact.whatsapp}?text=${encodeURIComponent(demo.contact.bookingMessage)}`
  const pitch = whatsappLink(`Hola Jonathan! Vi la propuesta de sitio para ${demo.business}`)
  const word = demo.servicesTitle.eyebrow.toLowerCase()
  const brandLetters = demo.brand.toUpperCase().split("")
  const gallery = demo.gallery ?? [h.image]

  const vars = {
    "--d-bg": t.bg,
    "--d-surface": t.surface,
    "--d-ink": t.ink,
    "--d-muted": t.muted,
    "--d-accent": t.accent,
    "--d-on-accent": t.onAccent,
    "--d-dark": t.dark,
    "--d-on-dark": t.onDark,
    "--d-line": `color-mix(in srgb, ${t.ink} 14%, transparent)`,
  } as React.CSSProperties

  const Brand = ({ className = "" }: { className?: string }) =>
    demo.logo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={demo.logo} alt={demo.brand} className={className} />
    ) : (
      <span className={`font-light uppercase tracking-[0.42em] ${className}`}>{demo.brand}</span>
    )

  return (
    <div className={`${sans.variable} mx min-h-screen overflow-x-clip bg-[var(--d-bg)] text-[var(--d-ink)]`} style={vars}>
      <DemoMotion />
      <style>{`
        html, html[data-theme] { background: ${t.bg}; }
        .mx { font-family: var(--font-demo-sans), system-ui, sans-serif; font-weight: 300; }
        .mx ::selection { background: ${t.accent}; color: ${t.onAccent}; }
        .mx .d-wrap { width: 100%; max-width: 1320px; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 3.5rem); }
        /* La turnera y el comparador usan estas clases: acá van rectas y en sans */
        .mx .d-serif { font-family: var(--font-demo-sans), system-ui, sans-serif; font-weight: 300; letter-spacing: 0; }
        .mx .mx-sq [class*="rounded-"]:not(.rounded-full) { border-radius: 2px !important; }
        .mx .d-compare { border-radius: 0 !important; }

        .mx .d-btn { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: .75rem;
          padding: 1rem 1.9rem; background: var(--d-accent); color: var(--d-on-accent); font-weight: 400; font-size: .78rem;
          text-transform: uppercase; letter-spacing: .24em; border-radius: 0; overflow: hidden; isolation: isolate;
          transition: color .5s ease; }
        .mx .d-btn::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--d-ink);
          transform: scaleX(0); transform-origin: right; transition: transform .6s cubic-bezier(.77,0,.18,1); }
        .mx .d-btn:hover:not(:disabled)::before { transform: scaleX(1); transform-origin: left; }
        .mx .mx-ghost { display: inline-flex; align-items: center; gap: .75rem; padding: 1rem 0; font-size: .78rem;
          text-transform: uppercase; letter-spacing: .24em; border-bottom: 1px solid currentColor; }
        .mx .mx-ghost svg { transition: transform .4s ease; }
        .mx .mx-ghost:hover svg { transform: translateX(6px); }

        /* Espacio para foto: liso, en el tono madera, con un marco fino */
        .mx .d-photo { color: var(--d-muted); background: ${t.surface};
          outline: 1px solid color-mix(in srgb, ${t.ink} 12%, transparent); outline-offset: -12px; }
        .mx .d-photo-alt { background: repeating-linear-gradient(0deg, ${t.surface} 0 2px, color-mix(in srgb, ${t.surface} 60%, white) 2px 9px); }

        @keyframes mx-up { from { opacity: 0; transform: translateY(110%); } to { opacity: 1; transform: none; } }
        @keyframes mx-fade { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes mx-rise { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes mx-zoom { from { transform: scale(1.25); } to { transform: scale(1); } }
        @keyframes mx-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes d-marquee { to { transform: translateX(-50%); } }

        .mx .mx-letter { display: inline-block; animation: mx-up 1.2s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .mx .mx-in { animation: mx-fade 1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .mx .mx-rise { animation: mx-rise 1.4s cubic-bezier(.77,0,.18,1) both; animation-delay: var(--d-delay, 0s); }
        .mx .mx-rise img { animation: mx-zoom 2.4s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .mx .mx-rule { transform-origin: left; animation: mx-line 1.4s cubic-bezier(.77,0,.18,1) both; animation-delay: var(--d-delay, 0s); }
        .mx .mx-fade { animation: mx-fade .9s cubic-bezier(.22,1,.36,1) both; }
        .mx .d-marquee { display: flex; width: max-content; animation: d-marquee var(--d-speed, 40s) linear infinite; }

        .js .mx .d-reveal { opacity: 0; transform: translateY(30px); transition: opacity 1.1s cubic-bezier(.22,1,.36,1), transform 1.1s cubic-bezier(.22,1,.36,1); transition-delay: var(--d-delay, 0s); }
        .js .mx .d-reveal.is-in { opacity: 1; transform: none; }
        .js .mx .mx-wipe { clip-path: inset(0 0 100% 0); transition: clip-path 1.4s cubic-bezier(.77,0,.18,1); transition-delay: var(--d-delay, 0s); }
        .js .mx .mx-wipe.is-in { clip-path: inset(0 0 0 0); }

        @supports (animation-timeline: view()) {
          @keyframes mx-par { from { transform: translateY(-6%) scale(1.12); } to { transform: translateY(6%) scale(1.12); } }
          .mx .mx-par img { animation: mx-par linear both; animation-timeline: view(); }
        }

        /* Filas de servicios: el fondo entra de izquierda a derecha */
        .mx .mx-row { position: relative; isolation: isolate; transition: color .5s ease, padding .5s cubic-bezier(.22,1,.36,1); }
        .mx .mx-row::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--d-accent);
          transform: scaleX(0); transform-origin: left; transition: transform .7s cubic-bezier(.77,0,.18,1); }
        .mx .mx-row:hover { color: var(--d-on-accent); padding-left: 1.5rem; padding-right: 1.5rem; }
        .mx .mx-row:hover::before { transform: scaleX(1); }
        .mx .mx-row:hover .mx-row-muted { color: color-mix(in srgb, var(--d-on-accent) 75%, transparent); }
        .mx .mx-row .mx-row-arrow { transition: transform .5s cubic-bezier(.22,1,.36,1); }
        .mx .mx-row:hover .mx-row-arrow { transform: translateX(8px); }

        @media (prefers-reduced-motion: reduce) {
          .mx *, .mx *::before, .mx *::after { animation: none !important; transition: none !important; }
          .js .mx .d-reveal { opacity: 1; transform: none; }
          .js .mx .mx-wipe { clip-path: none; }
        }
      `}</style>

      {/* Cartel de propuesta */}
      <div className="bg-[var(--d-dark)] text-[var(--d-on-dark)]">
        <div className="d-wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs font-normal">
          <span>
            Propuesta de diseño hecha por <strong className="font-medium">Webi Studio</strong> para {demo.business}. No es el sitio oficial.
          </span>
          <a href={pitch} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Hablemos
          </a>
        </div>
      </div>

      {/* Navegación: marca al centro */}
      <header className="sticky top-0 z-30 border-b border-[var(--d-line)] bg-[color-mix(in_srgb,var(--d-bg)_88%,transparent)] backdrop-blur-md">
        <nav className="d-wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center text-[0.72rem] uppercase tracking-[0.22em]">
          <div className="hidden gap-8 lg:flex">
            <a href="#servicios" className="hover:text-[var(--d-accent)]">{demo.servicesTitle.eyebrow}</a>
            <a href="#nosotros" className="hover:text-[var(--d-accent)]">{ab.eyebrow}</a>
            {demo.video && <a href="#recorrido" className="hover:text-[var(--d-accent)]">Recorrido</a>}
          </div>
          <a href="#inicio" className="col-start-1 justify-self-start text-base lg:col-start-2 lg:justify-self-center">
            <Brand className="h-8 w-auto" />
          </a>
          <div className="col-start-3 flex items-center justify-end gap-8">
            <a href="#opiniones" className="hidden hover:text-[var(--d-accent)] lg:inline">Opiniones</a>
            <a href="#visitanos" className="hidden hover:text-[var(--d-accent)] lg:inline">Ubicación</a>
            <a href="#agenda" className="hidden border border-[var(--d-ink)] px-4 py-2 transition-colors hover:bg-[var(--d-ink)] hover:text-[var(--d-bg)] sm:inline-block">
              Reservar
            </a>
          </div>
        </nav>
      </header>

      <main id="inicio">
        {/* Hero: la marca enorme, letra por letra, y la galería del lugar */}
        <section className="pt-12 md:pt-16">
          <div className="d-wrap text-center">
            <div className="mx-in" style={delay(0.05)}>
              <Label>{h.eyebrow}</Label>
            </div>
            <h1 className="mt-6 overflow-hidden text-[clamp(3.2rem,15vw,13.5rem)] font-extralight leading-[0.9] tracking-[0.12em]" aria-label={demo.brand}>
              {brandLetters.map((l, i) => (
                <span key={i} className="mx-letter" style={delay(0.15 + i * 0.06)} aria-hidden>
                  {l}
                </span>
              ))}
            </h1>
            <div className="mx-in mt-4 flex items-center justify-center gap-5" style={delay(0.7)}>
              <span className="mx-rule h-px w-12 bg-[var(--d-ink)]" style={delay(0.8)} />
              <p className="text-sm uppercase tracking-[0.5em]">{h.title[1]}</p>
              <span className="mx-rule h-px w-12 bg-[var(--d-ink)]" style={delay(0.8)} />
            </div>
          </div>

          <div className="d-wrap mt-14">
            <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
              {gallery.slice(0, 3).map((g, i) => (
                <div
                  key={g.label}
                  className={`mx-rise aspect-[3/4] w-[72%] shrink-0 snap-center overflow-hidden sm:w-auto ${i === 1 ? "sm:mt-16" : ""}`}
                  style={delay(0.4 + i * 0.15)}
                >
                  <Photo slot={g} priority={i === 0} />
                </div>
              ))}
            </div>
          </div>

          <div className="d-wrap mt-14 grid items-end gap-8 pb-20 md:grid-cols-[1.2fr_1fr] md:pb-28">
            <div className="d-reveal">
              <p className="text-[clamp(2rem,4.5vw,3.6rem)] font-extralight leading-[1.05]">{h.headline}</p>
              <p className="mt-5 max-w-lg text-[var(--d-muted)]">{h.intro}</p>
            </div>
            <div className="d-reveal flex flex-col items-start gap-6 md:items-end" style={delay(0.1)}>
              <div className="flex items-center gap-4">
                <span className="text-5xl font-extralight">
                  <span data-count={demo.rating.value} data-decimals="1">{demo.rating.value.toFixed(1)}</span>
                </span>
                <span className="text-xs uppercase tracking-[0.2em] text-[var(--d-muted)]">
                  <span className="flex gap-0.5 text-[var(--d-accent)]" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </span>
                  <span className="mt-1 block">{demo.rating.count} reseñas en {demo.rating.source}</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <a href="#agenda" className="d-btn">Agenda tu cita</a>
                <a href="#servicios" className="mx-ghost">Ver {word} <ArrowRight className="size-4" /></a>
              </div>
            </div>
          </div>
        </section>

        {/* Frase */}
        {demo.statement && (
          <section className="border-y border-[var(--d-line)] bg-[var(--d-surface)]">
            <div className="d-wrap py-24 text-center md:py-32">
              <p className="d-reveal mx-auto max-w-4xl text-[clamp(1.8rem,4.2vw,3.4rem)] font-extralight leading-tight">
                {demo.statement}
              </p>
              <p className="d-reveal mt-8 text-xs uppercase tracking-[0.32em] text-[var(--d-muted)]" style={delay(0.15)}>
                {demo.footer.name}
              </p>
            </div>
          </section>
        )}

        {/* Servicios: lista tipo menú */}
        <section id="servicios" className="d-wrap scroll-mt-16 py-24 md:py-32">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end">
            <div className="d-reveal">
              <Label>{demo.servicesTitle.eyebrow}</Label>
              <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">
                {demo.servicesTitle.title} <span className="italic text-[var(--d-accent)]">{demo.servicesTitle.em}</span>
              </h2>
            </div>
            <p className="d-reveal max-w-sm text-[var(--d-muted)] md:justify-self-end" style={delay(0.1)}>
              {demo.servicesTitle.note}
            </p>
          </div>
          <ul className="mt-16 border-b border-[var(--d-line)]">
            {demo.services.map((s, i) => (
              <li key={s.id} className="d-reveal border-t border-[var(--d-line)]" style={delay(i * 0.05)}>
                <BookButton
                  serviceId={s.id}
                  className="mx-row grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-7 md:grid-cols-[4rem_1.1fr_1.4fr_auto] md:gap-x-8"
                >
                  <span className="mx-row-muted text-sm text-[var(--d-muted)]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="text-2xl font-light md:text-3xl">{s.name}</span>
                    {s.tag && (
                      <span className="border border-current px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.2em]">{s.tag}</span>
                    )}
                  </span>
                  <span className="mx-row-muted col-start-2 text-sm text-[var(--d-muted)] md:col-start-auto">{s.description}</span>
                  <span className="mx-row-arrow col-start-3 row-start-1 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.22em] md:col-start-auto md:row-start-auto">
                    <span className="hidden md:inline">Agendar</span> <ArrowRight className="size-4" />
                  </span>
                </BookButton>
              </li>
            ))}
          </ul>
          <div className="d-reveal mt-10 flex flex-wrap items-center justify-between gap-6">
            <p className="text-xl font-light">
              {demo.fallback.cardTitle[0]} <span className="italic text-[var(--d-accent)]">{demo.fallback.cardTitle[1]}</span>
            </p>
            <BookButton serviceId={demo.fallback.id} className="d-btn">
              {demo.fallback.cta}
            </BookButton>
          </div>
        </section>

        {/* El lugar */}
        <section id="nosotros" className="scroll-mt-16 bg-[var(--d-surface)]">
          <div className="d-wrap grid items-center gap-14 py-24 md:grid-cols-2 md:py-32">
            <div className="relative md:order-2">
              <div className="mx-wipe mx-par d-reveal aspect-[4/5] overflow-hidden border-[10px] border-[var(--d-bg)] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.4)]">
                <Photo slot={ab.image} />
              </div>
            </div>
            <div>
              <div className="d-reveal">
                <Label>{ab.eyebrow}</Label>
                <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">
                  {ab.title} <span className="italic text-[var(--d-accent)]">{ab.em}</span>
                </h2>
              </div>
              {ab.body.map((b, i) => (
                <p key={b} className="d-reveal mt-6 max-w-xl text-lg text-[var(--d-muted)]" style={delay(0.1 + i * 0.08)}>
                  {b}
                </p>
              ))}
              <dl className="mt-12 border-t border-[var(--d-line)]">
                {ab.pillars.map((x, i) => (
                  <div key={x.title} className="d-reveal grid grid-cols-[1fr_1.4fr] gap-6 border-b border-[var(--d-line)] py-5" style={delay(0.15 + i * 0.08)}>
                    <dt className="text-xs uppercase tracking-[0.22em]">{x.title}</dt>
                    <dd className="text-sm text-[var(--d-muted)]">{x.text}</dd>
                  </div>
                ))}
              </dl>
              {ab.chips && (
                <p className="d-reveal mt-8 text-xs uppercase tracking-[0.22em] text-[var(--d-accent)]" style={delay(0.3)}>
                  {ab.chips.join("  ·  ")}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Recorrido en video */}
        {demo.video && (
          <section id="recorrido" className="scroll-mt-16 bg-[var(--d-dark)] text-[var(--d-on-dark)]">
            <div className="d-wrap grid items-center gap-12 py-24 md:grid-cols-[1fr_auto_1fr] md:py-32">
              <div className="d-reveal md:text-right">
                <Label light>Recorrido</Label>
                <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">{demo.video.title}</h2>
              </div>
              <div className="d-reveal mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]" style={delay(0.1)}>
                <DemoVideo src={demo.video.src} poster={demo.video.poster} label={demo.video.title} />
              </div>
              <div className="d-reveal" style={delay(0.2)}>
                <p className="max-w-xs text-lg opacity-80">{demo.video.text}</p>
                <a href="#agenda" className="mx-ghost mt-8">
                  Agenda tu visita <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </section>
        )}

        {/* Equipo */}
        {demo.team && (
          <section id="equipo" className="d-wrap scroll-mt-16 py-24 md:py-32">
            <div className="d-reveal text-center">
              <Label>{demo.team.eyebrow}</Label>
              <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">
                {demo.team.title} <span className="italic text-[var(--d-accent)]">{demo.team.em}</span>
              </h2>
            </div>
            <div className="mt-16 grid gap-8 sm:grid-cols-3">
              {demo.team.members.map((m, i) => (
                <figure key={m.name + i} className="d-reveal group" style={delay(i * 0.1)}>
                  <div className="aspect-[4/5] overflow-hidden">
                    <Photo slot={m.photo} className="grayscale-[30%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                  </div>
                  <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-b border-[var(--d-line)] pb-4">
                    <span className="text-lg font-normal uppercase tracking-[0.16em]">{m.name}</span>
                    <span className="text-right text-xs text-[var(--d-muted)]">{m.role}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Antes y después: su video de transformación, o pares de fotos */}
        <section id="resultados" className="scroll-mt-16 border-t border-[var(--d-line)]">
          <div className="d-wrap py-24 md:py-32">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="d-reveal">
                <Label>{demo.resultsTitle.eyebrow}</Label>
                <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">
                  {demo.resultsTitle.title} <span className="italic text-[var(--d-accent)]">{demo.resultsTitle.em}</span>
                </h2>
              </div>
              {!demo.resultsVideo && (
                <p className="d-reveal text-xs uppercase tracking-[0.22em] text-[var(--d-muted)]" style={delay(0.1)}>
                  Desliza para comparar
                </p>
              )}
            </div>

            {demo.resultsVideo ? (
              <div className="mt-16 grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
                <div className="d-reveal mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden shadow-[0_40px_100px_-40px_rgba(0,0,0,0.45)]">
                  <DemoVideo src={demo.resultsVideo.src} label={`${demo.resultsTitle.title} ${demo.resultsTitle.em}`} />
                </div>
                <div>
                  {demo.resultsVideo.tag && (
                    <p className="d-reveal text-[0.7rem] uppercase tracking-[0.32em] text-[var(--d-accent)]">{demo.resultsVideo.tag}</p>
                  )}
                  <p className="d-reveal mt-5 text-[clamp(2rem,4vw,3.4rem)] font-extralight italic leading-tight" style={delay(0.05)}>
                    “{demo.resultsVideo.quote}”
                  </p>
                  <ol className="mt-10 border-t border-[var(--d-line)]">
                    {demo.resultsVideo.steps.map((st, i) => (
                      <li
                        key={st}
                        className="d-reveal grid grid-cols-[3rem_1fr] items-baseline border-b border-[var(--d-line)] py-4"
                        style={delay(0.1 + i * 0.08)}
                      >
                        <span className="text-xs text-[var(--d-muted)]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-xl font-light">{st}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="d-reveal mt-10 text-2xl font-light text-[var(--d-accent)]" style={delay(0.45)}>
                    {demo.resultsVideo.closing}
                  </p>
                  <p className="d-reveal mt-3 max-w-md text-[var(--d-muted)]" style={delay(0.5)}>
                    {demo.resultsTitle.note}
                  </p>
                  <div className="d-reveal mt-8" style={delay(0.55)}>
                    <BookButton serviceId={demo.services[0].id} className="d-btn">
                      Quiero mi cambio
                    </BookButton>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-14 grid gap-5 md:grid-cols-3">
                  {demo.results.map((r, i) => (
                    <figure key={r.title} className="d-reveal" style={delay(i * 0.1)}>
                      <CompareSlider before={r.before} after={r.after} title={r.title} />
                      <figcaption className="mt-4 text-xs uppercase tracking-[0.22em]">{r.title}</figcaption>
                    </figure>
                  ))}
                </div>
                <p className="mt-8 text-xs text-[var(--d-muted)]">{demo.resultsTitle.note}</p>
              </>
            )}
          </div>
        </section>

        {/* Opiniones: una grande por vez */}
        <section id="opiniones" className="scroll-mt-16 bg-[var(--d-surface)]">
          <div className="d-wrap py-24 md:py-32">
            <div className="d-reveal mb-14 text-center">
              <Label>Opiniones</Label>
              <p className="mt-4 text-sm text-[var(--d-muted)]">
                <span data-count={demo.rating.value} data-decimals="1">{demo.rating.value.toFixed(1)}</span> de 5 ·{" "}
                {demo.rating.count} reseñas en {demo.rating.source}
              </p>
            </div>
            <div className="d-reveal" style={delay(0.1)}>
              <ReviewRotator reviews={demo.reviews} />
            </div>
          </div>
        </section>

        {/* Agenda */}
        <section id="agenda" className="scroll-mt-16">
          <div className="d-wrap grid gap-12 py-24 md:py-32 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="d-reveal">
              <Label>Agenda</Label>
              <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">
                Reserva <span className="italic text-[var(--d-accent)]">tu momento.</span>
              </h2>
              <p className="mt-6 max-w-sm text-[var(--d-muted)]">
                Elige {word.replace(/s$/, "")}, día y hora. Te confirmamos por WhatsApp.
              </p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="mx-ghost mt-8">
                <MessageCircle className="size-4" /> {demo.contact.whatsappLabel}
              </a>
            </div>
            <div className="mx-sq d-reveal border border-[var(--d-line)] bg-white/60" style={delay(0.12)}>
              <Booking demo={demo} />
            </div>
          </div>
        </section>

        {/* Ubicación */}
        <section id="visitanos" className="relative scroll-mt-16 border-t border-[var(--d-line)]">
          <div className="grid md:grid-cols-2">
            <div className="d-wrap flex flex-col justify-center py-20 md:py-28 md:pr-16">
              <div className="d-reveal">
                <Label>Ubicación</Label>
                <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-extralight leading-[1.02]">Visítanos.</h2>
                <p className="mt-8 text-lg">{main.address}</p>
                <dl className="mt-8 border-t border-[var(--d-line)] text-sm">
                  <div className="grid grid-cols-[8rem_1fr] border-b border-[var(--d-line)] py-4">
                    <dt className="text-xs uppercase tracking-[0.22em] text-[var(--d-muted)]">Horario</dt>
                    <dd>{main.scheduleLabel}</dd>
                  </div>
                  <div className="grid grid-cols-[8rem_1fr] border-b border-[var(--d-line)] py-4">
                    <dt className="text-xs uppercase tracking-[0.22em] text-[var(--d-muted)]">WhatsApp</dt>
                    <dd>{demo.contact.whatsappLabel}</dd>
                  </div>
                  {demo.contact.phoneLabel && (
                    <div className="grid grid-cols-[8rem_1fr] border-b border-[var(--d-line)] py-4">
                      <dt className="text-xs uppercase tracking-[0.22em] text-[var(--d-muted)]">Teléfono</dt>
                      <dd>{demo.contact.phoneLabel}</dd>
                    </div>
                  )}
                </dl>
                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="d-btn">
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                  {demo.contact.instagram && (
                    <a href={demo.contact.instagram.url} target="_blank" rel="noopener noreferrer" className="mx-ghost">
                      <Instagram className="size-4" /> {demo.contact.instagram.handle}
                    </a>
                  )}
                </div>
              </div>
            </div>
            {main.mapQuery && (
              <div className="min-h-[360px] md:min-h-full">
                <iframe
                  title={`Mapa: ${main.address}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(main.mapQuery)}&output=embed`}
                  className="h-full min-h-[360px] w-full grayscale"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="overflow-hidden border-t border-[var(--d-line)] bg-[var(--d-surface)]">
        <div className="d-wrap py-14">
          <p className="select-none text-center text-[clamp(3rem,13vw,11rem)] font-extralight leading-none tracking-[0.12em] text-[color-mix(in_srgb,var(--d-ink)_10%,transparent)]" aria-hidden>
            {demo.brand.toUpperCase()}
          </p>
          <div className="mt-10 flex flex-col gap-3 text-xs uppercase tracking-[0.2em] text-[var(--d-muted)] md:flex-row md:justify-between">
            <span>{demo.footer.name}</span>
            {demo.footer.line && <span>{demo.footer.line}</span>}
          </div>
        </div>
      </footer>

      {/* Firma de la propuesta */}
      <div className="bg-[var(--d-dark)] text-[var(--d-on-dark)]">
        <div className="d-wrap flex flex-col items-start justify-between gap-4 py-8 text-sm sm:flex-row sm:items-center">
          <p className="opacity-80">
            Propuesta diseñada por <strong className="font-medium">Webi Studio</strong>: sitio web y agenda de citas en línea.
          </p>
          <div className="flex gap-4">
            <a href={pitch} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Quiero mi sitio
            </a>
            <a href={SITE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 opacity-70">
              webistudio.net
            </a>
          </div>
        </div>
      </div>

      {/* Botón fijo en celular */}
      <a href="#agenda" className="d-btn !fixed bottom-4 left-4 right-4 z-40 sm:!hidden" aria-label="Agenda tu cita">
        Agenda tu cita
      </a>
    </div>
  )
}
