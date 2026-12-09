import { Cormorant_Garamond } from "next/font/google"
import { ArrowUpRight, BadgeCheck, Camera, Instagram, MapPin, MessageCircle, Star } from "lucide-react"
import type { DemoClinic } from "@/lib/demos"
import type { DemoPhotoSlot } from "@/lib/demos/types"
import { SITE, whatsappLink } from "@/lib/site"
import { Booking, BookButton } from "./booking"
import { CompareSlider, DemoMotion } from "./effects"

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-demo-serif",
  display: "swap",
})

/** Foto, o un espacio marcado mientras no esté */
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
  return (
    <div
      className={`d-photo flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${className}`}
      role="img"
      aria-label={`Espacio para foto: ${slot.label}`}
    >
      <Camera className="size-6 opacity-60" />
      <span className="max-w-[16rem] text-xs uppercase tracking-[0.14em] opacity-70">{slot.label}</span>
    </div>
  )
}

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="size-4 fill-current" />
      ))}
    </span>
  )
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`d-eyebrow flex items-center gap-3 ${light ? "!text-[color-mix(in_srgb,var(--d-accent)_70%,white)]" : ""}`}>
      <span className="h-px w-8 bg-current" />
      {children}
    </p>
  )
}

export function ClinicTemplate({ demo }: { demo: DemoClinic }) {
  const t = demo.theme
  const p = demo.professional
  const wa = `https://wa.me/${demo.contact.whatsapp}?text=${encodeURIComponent(demo.contact.bookingMessage)}`
  const main = demo.locations.find((l) => l.address)
  const pitch = whatsappLink(`Hola Jonathan! Vi la propuesta de sitio para ${demo.business}`)
  const firstName = p.name.replace(/^Dr[a]?\.?\s*/, "")
  // "Dr. Javier" arriba y "Alvarado" en itálica abajo
  const nameWords = p.name.split(" ")
  const nameA = nameWords.slice(0, -1).join(" ")
  const nameRest = nameWords.slice(-1)
  const half = Math.ceil(demo.reviews.length / 2)
  const reviewRows = [demo.reviews.slice(0, half), demo.reviews.slice(half)]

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

  const Mark = ({ className = "" }: { className?: string }) =>
    demo.logo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={demo.logo} alt="" aria-hidden className={className} />
    ) : null

  return (
    <div className={`${serif.variable} demo min-h-screen overflow-x-clip bg-[var(--d-bg)] text-[var(--d-ink)]`} style={vars}>
      <DemoMotion />
      <style>{`
        html, html[data-theme] { background: ${t.bg}; }
        .demo ::selection { background: ${t.accent}; color: ${t.onAccent}; }
        .demo .d-serif { font-family: var(--font-demo-serif), Georgia, serif; font-weight: 400; letter-spacing: -0.015em; font-variant-numeric: lining-nums; }
        .demo .d-wrap { width: 100%; max-width: 1240px; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 3rem); }
        .demo .d-eyebrow { font-size: .72rem; letter-spacing: .22em; text-transform: uppercase; color: var(--d-accent); font-weight: 500; }

        .demo .d-btn { position: relative; overflow: hidden; display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
          border-radius: 999px; padding: .95rem 1.7rem; background: var(--d-accent); color: var(--d-on-accent); font-weight: 500; font-size: .95rem;
          box-shadow: 0 10px 30px -12px color-mix(in srgb, ${t.accent} 80%, transparent);
          transition: transform .35s cubic-bezier(.22,1,.36,1), box-shadow .35s ease; }
        .demo .d-btn::after { content: ""; position: absolute; inset: 0; transform: translateX(-120%) skewX(-20deg);
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); transition: transform .8s ease; }
        .demo .d-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 18px 40px -14px color-mix(in srgb, ${t.accent} 90%, transparent); }
        .demo .d-btn:hover:not(:disabled)::after { transform: translateX(120%) skewX(-20deg); }
        .demo .d-btn-ghost { display: inline-flex; align-items: center; gap: .5rem; border-radius: 999px; padding: .95rem 1.7rem;
          border: 1px solid var(--d-line); font-weight: 500; font-size: .95rem; transition: border-color .3s ease, background .3s ease; }
        .demo .d-btn-ghost:hover { border-color: var(--d-accent); background: color-mix(in srgb, ${t.accent} 8%, transparent); }

        .demo .d-photo { color: var(--d-muted);
          background: repeating-linear-gradient(135deg, color-mix(in srgb, ${t.accent} 12%, ${t.surface}) 0 14px, ${t.surface} 14px 28px); }
        .demo .d-photo-alt { background: repeating-linear-gradient(45deg, color-mix(in srgb, ${t.accent} 20%, ${t.surface}) 0 14px, color-mix(in srgb, ${t.accent} 6%, ${t.surface}) 14px 28px); }

        /* Arco: marco de las fotos del doctor */
        .demo .d-arch { border-radius: 999px 999px 28px 28px; }

        /* Entrada del hero */
        @keyframes d-up { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
        @keyframes d-mask { from { clip-path: inset(100% 0 0 0 round 999px 999px 28px 28px); } to { clip-path: inset(0 0 0 0 round 999px 999px 28px 28px); } }
        @keyframes d-zoom { from { transform: scale(1.18); } to { transform: scale(1.02); } }
        @keyframes d-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes d-spin { to { transform: rotate(360deg); } }
        @keyframes d-marquee { to { transform: translateX(-50%); } }
        @keyframes d-marquee-r { from { transform: translateX(-50%); } to { transform: translateX(0); } }
        @keyframes d-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }

        .demo .d-in { animation: d-up 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .demo .d-mask { animation: d-mask 1.5s cubic-bezier(.77,0,.18,1) .15s both; }
        .demo .d-mask img { animation: d-zoom 2.6s cubic-bezier(.22,1,.36,1) .15s both; }
        .demo .d-float { animation: d-float 6s ease-in-out infinite; }
        .demo .d-spin { animation: d-spin 28s linear infinite; }
        .demo .d-marquee { display: flex; width: max-content; animation: d-marquee var(--d-speed, 40s) linear infinite; }
        .demo .d-marquee-r { display: flex; width: max-content; animation: d-marquee-r var(--d-speed, 40s) linear infinite; }
        .demo .d-marquee-mask { mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
        .demo .d-marquee-mask:hover .d-marquee, .demo .d-marquee-mask:hover .d-marquee-r { animation-play-state: paused; }

        /* Aparición al hacer scroll */
        .js .demo .d-reveal { opacity: 0; transform: translateY(36px); transition: opacity 1.1s cubic-bezier(.22,1,.36,1), transform 1.1s cubic-bezier(.22,1,.36,1); transition-delay: var(--d-delay, 0s); }
        .js .demo .d-reveal.is-in { opacity: 1; transform: none; }
        .js .demo .d-reveal-img { clip-path: inset(18% 0 0 0 round 999px 999px 28px 28px); transition: clip-path 1.4s cubic-bezier(.77,0,.18,1); }
        .js .demo .d-reveal-img.is-in { clip-path: inset(0 0 0 0 round 999px 999px 28px 28px); }

        /* Parallax de las fotos (navegadores con scroll-driven animations) */
        @supports (animation-timeline: view()) {
          @keyframes d-par { from { transform: translateY(-7%) scale(1.15); } to { transform: translateY(7%) scale(1.15); } }
          .demo .d-parallax img { animation: d-par linear both; animation-timeline: view(); }
        }

        /* Tarjetas de tratamientos */
        .demo .d-card { position: relative; overflow: hidden; isolation: isolate; transition: color .5s ease, transform .5s cubic-bezier(.22,1,.36,1); }
        .demo .d-card::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--d-dark);
          transform: translateY(101%); transition: transform .6s cubic-bezier(.22,1,.36,1); }
        .demo .d-card:hover { color: var(--d-on-dark); transform: translateY(-4px); }
        .demo .d-card:hover::before { transform: none; }
        .demo .d-card:hover .d-card-muted { color: color-mix(in srgb, var(--d-on-dark) 70%, transparent); }
        .demo .d-card .d-card-arrow { transition: transform .5s cubic-bezier(.22,1,.36,1); }
        .demo .d-card:hover .d-card-arrow { transform: rotate(45deg); }

        .demo .d-grain { background-image: radial-gradient(circle at 20% 10%, color-mix(in srgb, ${t.accent} 22%, transparent), transparent 45%),
          radial-gradient(circle at 90% 80%, color-mix(in srgb, ${t.accent} 14%, transparent), transparent 40%); }

        @media (prefers-reduced-motion: reduce) {
          .demo *, .demo *::before, .demo *::after { animation: none !important; transition: none !important; }
          .js .demo .d-reveal { opacity: 1; transform: none; }
          .js .demo .d-reveal-img { clip-path: none; }
        }
      `}</style>

      {/* Cartel de propuesta */}
      <div className="bg-[var(--d-dark)] text-[var(--d-on-dark)]">
        <div className="d-wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs">
          <span>
            Propuesta de diseño hecha por <strong>Webi Studio</strong> para {demo.business}. No es el sitio oficial.
          </span>
          <a href={pitch} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Hablemos
          </a>
        </div>
      </div>

      {/* Navegación */}
      <header className="sticky top-0 z-30 border-b border-[var(--d-line)] bg-[color-mix(in_srgb,var(--d-bg)_85%,transparent)] backdrop-blur-md">
        <nav className="d-wrap flex h-16 items-center justify-between gap-6">
          <a href="#inicio" className="flex items-center gap-3">
            <Mark className="h-7 w-auto" />
            <span className="d-serif text-xl leading-none sm:text-2xl">{p.name}</span>
          </a>
          <div className="hidden items-center gap-7 text-sm lg:flex">
            {[
              ["#tratamientos", "Tratamientos"],
              ["#doctor", "El doctor"],
              ["#resultados", "Resultados"],
              ["#opiniones", "Opiniones"],
              ["#visitanos", "Ubicación"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="group relative py-1">
                {label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[var(--d-accent)] transition-transform duration-500 group-hover:scale-x-100" />
              </a>
            ))}
          </div>
          <a href="#agenda" className="d-btn !hidden !px-5 !py-2.5 text-sm sm:!inline-flex">
            Agenda tu cita
          </a>
        </nav>
      </header>

      <main id="inicio">
        {/* Hero */}
        <section className="relative">
          {/* Monograma de fondo */}
          {demo.logo && (
            <Mark className="pointer-events-none absolute -left-[8%] top-10 hidden w-[52%] max-w-[720px] opacity-[0.06] lg:block" />
          )}
          <div className="d-wrap relative grid items-center gap-14 pb-20 pt-10 md:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28">
            <div>
              <div className="d-in" style={{ "--d-delay": ".1s" } as React.CSSProperties}>
                <Eyebrow>{p.eyebrow}</Eyebrow>
              </div>
              <h1 className="d-serif mt-6 text-[clamp(3.4rem,9vw,7.5rem)] font-light leading-[0.88]">
                <span className="d-in block" style={{ "--d-delay": ".2s" } as React.CSSProperties}>
                  {nameA}
                </span>
                <span className="d-in block italic text-[var(--d-accent)]" style={{ "--d-delay": ".32s" } as React.CSSProperties}>
                  {nameRest.join(" ")}
                </span>
              </h1>
              <p className="d-serif d-in mt-7 max-w-xl text-2xl leading-snug sm:text-[1.9rem]" style={{ "--d-delay": ".45s" } as React.CSSProperties}>
                {p.headline}
              </p>
              <p className="d-in mt-5 max-w-lg text-[var(--d-muted)]" style={{ "--d-delay": ".55s" } as React.CSSProperties}>
                {p.intro}
              </p>
              <div className="d-in mt-9 flex flex-wrap gap-3" style={{ "--d-delay": ".65s" } as React.CSSProperties}>
                <a href="#agenda" className="d-btn">Agenda tu cita</a>
                <a href="#tratamientos" className="d-btn-ghost">Ver tratamientos</a>
              </div>
              <div className="d-in mt-12 flex items-center gap-5" style={{ "--d-delay": ".75s" } as React.CSSProperties}>
                <p className="d-serif text-5xl leading-none">
                  <span data-count={demo.rating.value} data-decimals="1">{demo.rating.value.toFixed(1)}</span>
                </p>
                <div className="text-sm">
                  <Stars className="text-[var(--d-accent)]" />
                  <p className="mt-1 text-[var(--d-muted)]">
                    <span data-count={demo.rating.count}>{demo.rating.count}</span> reseñas en {demo.rating.source}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[480px]">
              {/* Sello giratorio */}
              <div className="absolute -left-6 top-16 z-10 hidden size-32 sm:block">
                <svg viewBox="0 0 100 100" className="d-spin size-full text-[var(--d-accent)]" aria-hidden>
                  <defs>
                    <path id="d-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                  </defs>
                  <text fontSize="7.6" letterSpacing="2.1" fill="currentColor">
                    <textPath href="#d-circle" textLength="236">AESTHETIC BEAUTY · AGENDA TU CITA ·</textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-[var(--d-bg)] shadow-md">
                  <Mark className="h-7 w-auto" />
                </div>
              </div>
              {/* Arco de fondo */}
              <div className="d-arch absolute inset-0 translate-x-4 translate-y-4 border border-[var(--d-accent)] opacity-60" />
              <div className="d-arch d-mask relative aspect-[4/5] overflow-hidden bg-[var(--d-surface)]">
                <Photo slot={p.portrait} priority className="object-[50%_30%]" />
              </div>
              <div className="d-float absolute -bottom-6 left-4 right-4 z-10 rounded-2xl sm:left-auto bg-[var(--d-bg)] p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)] sm:-right-8">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <BadgeCheck className="size-4 text-[var(--d-accent)]" /> Médico con cédula profesional
                </p>
                {p.credentials.map((c) => (
                  <p key={c.label} className="mt-1 text-xs text-[var(--d-muted)]">
                    {c.label} {c.value}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Franja de tratamientos */}
        <div className="d-marquee-mask overflow-hidden bg-[var(--d-dark)] py-6 text-[var(--d-on-dark)]" aria-hidden>
          <div className="d-marquee" style={{ "--d-speed": "50s" } as React.CSSProperties}>
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {demo.services.map((s) => (
                  <span key={s.id} className="flex items-center">
                    <span className="d-serif whitespace-nowrap px-8 text-3xl italic sm:text-4xl">{s.name}</span>
                    <span className="text-[var(--d-accent)]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Sedes */}
        <section className="border-b border-[var(--d-line)]">
          <div className="d-wrap grid divide-y divide-[var(--d-line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {demo.locations.map((l, i) => (
              <div
                key={l.id}
                className="d-reveal py-6 sm:px-8 sm:first:pl-0"
                style={{ "--d-delay": `${i * 0.1}s` } as React.CSSProperties}
              >
                <p className="flex items-center gap-2 font-medium">
                  <MapPin className="size-4 text-[var(--d-accent)]" /> {l.city}
                </p>
                <p className="mt-1 text-sm text-[var(--d-muted)]">{l.scheduleLabel}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tratamientos */}
        <section id="tratamientos" className="d-wrap scroll-mt-20 py-24 md:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="d-reveal">
              <Eyebrow>Tratamientos</Eyebrow>
              <h2 className="d-serif mt-4 max-w-2xl text-5xl font-light leading-[1.02] sm:text-6xl">
                Lo que hacemos, <em className="text-[var(--d-accent)]">explicado sin vueltas.</em>
              </h2>
            </div>
            <p className="d-reveal max-w-sm text-sm text-[var(--d-muted)]" style={{ "--d-delay": ".1s" } as React.CSSProperties}>
              Si no sabes qué es lo adecuado para ti, agenda una valoración y lo vemos juntos.
            </p>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {demo.services.map((s, i) => (
              <article
                key={s.id}
                className="d-reveal"
                style={{ "--d-delay": `${(i % 3) * 0.08}s` } as React.CSSProperties}
              >
                <BookButton serviceId={s.id} className="d-card flex h-full min-h-[260px] flex-col rounded-[28px] bg-[var(--d-surface)] p-7">
                  <span className="flex items-start justify-between">
                    <span className="d-serif text-lg text-[var(--d-accent)]">{String(i + 1).padStart(2, "0")}</span>
                    {s.tag && (
                      <span className="rounded-full border border-current px-3 py-1 text-[0.7rem] uppercase tracking-[0.12em] text-[var(--d-accent)]">
                        {s.tag}
                      </span>
                    )}
                  </span>
                  <h3 className="d-serif mt-auto pt-10 text-[2rem] leading-tight">{s.name}</h3>
                  <p className="d-card-muted mt-3 text-sm text-[var(--d-muted)] transition-colors duration-500">{s.description}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium">
                    Agendar
                    <span className="d-card-arrow inline-flex size-8 items-center justify-center rounded-full border border-current">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </span>
                </BookButton>
              </article>
            ))}
            <article className="d-reveal" style={{ "--d-delay": ".16s" } as React.CSSProperties}>
              <div className="flex h-full min-h-[260px] flex-col justify-between rounded-[28px] border border-dashed border-[var(--d-accent)] p-7">
                <h3 className="d-serif text-[2rem] leading-tight">
                  ¿No sabes por dónde <em className="text-[var(--d-accent)]">empezar?</em>
                </h3>
                <BookButton serviceId="valoracion" className="d-btn mt-6 w-fit">
                  Agenda una valoración
                </BookButton>
              </div>
            </article>
          </div>
        </section>

        {/* El doctor */}
        <section id="doctor" className="d-grain scroll-mt-16 bg-[var(--d-dark)] text-[var(--d-on-dark)]">
          <div className="d-wrap grid items-center gap-14 py-24 md:py-32 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative mx-auto w-full max-w-[440px]">
              <div className="d-arch absolute inset-0 -translate-x-4 translate-y-4 border border-[var(--d-accent)] opacity-50" />
              <div className="d-arch d-reveal-img d-reveal d-parallax relative aspect-[9/13] overflow-hidden">
                <Photo slot={p.secondary} className="object-[50%_35%]" />
              </div>
            </div>
            <div>
              <div className="d-reveal">
                <Eyebrow light>El doctor</Eyebrow>
                <h2 className="d-serif mt-4 text-5xl font-light leading-[1.02] sm:text-6xl">
                  Hola, soy <em className="text-[color-mix(in_srgb,var(--d-accent)_70%,white)]">{firstName}.</em>
                </h2>
              </div>
              {p.bio.map((b, i) => (
                <p key={b} className="d-reveal mt-6 max-w-xl text-lg opacity-80" style={{ "--d-delay": `${0.1 + i * 0.08}s` } as React.CSSProperties}>
                  {b}
                </p>
              ))}
              <div className="mt-12 grid gap-8 sm:grid-cols-3">
                {p.pillars.map((x, i) => (
                  <div key={x.title} className="d-reveal" style={{ "--d-delay": `${0.15 + i * 0.1}s` } as React.CSSProperties}>
                    <p className="d-serif text-4xl text-[color-mix(in_srgb,var(--d-accent)_70%,white)]">0{i + 1}</p>
                    <p className="mt-3 border-t border-[color-mix(in_srgb,var(--d-on-dark)_20%,transparent)] pt-3 font-medium">{x.title}</p>
                    <p className="mt-2 text-sm opacity-70">{x.text}</p>
                  </div>
                ))}
              </div>
              <div className="d-reveal mt-12 flex flex-wrap gap-2 text-xs" style={{ "--d-delay": ".3s" } as React.CSSProperties}>
                {p.credentials.map((c) => (
                  <span key={c.label} className="rounded-full border border-[color-mix(in_srgb,var(--d-on-dark)_25%,transparent)] px-4 py-2">
                    {c.label}: {c.value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Resultados */}
        <section id="resultados" className="d-wrap scroll-mt-20 py-24 md:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="d-reveal">
              <Eyebrow>Resultados</Eyebrow>
              <h2 className="d-serif mt-4 text-5xl font-light leading-[1.02] sm:text-6xl">
                Antes <em className="text-[var(--d-accent)]">y después.</em>
              </h2>
            </div>
            <p className="d-reveal max-w-xs text-sm text-[var(--d-muted)]" style={{ "--d-delay": ".1s" } as React.CSSProperties}>
              Desliza sobre cada foto para comparar.
            </p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {demo.results.map((r, i) => (
              <figure key={r.title} className="d-reveal" style={{ "--d-delay": `${i * 0.1}s` } as React.CSSProperties}>
                <CompareSlider before={r.before} after={r.after} title={r.title} />
                <figcaption className="d-serif mt-4 text-2xl">{r.title}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-8 text-xs text-[var(--d-muted)]">
            Fotos publicadas con autorización de los pacientes. Los resultados varían en cada persona.
          </p>
        </section>

        {/* Opiniones */}
        <section id="opiniones" className="scroll-mt-16 overflow-hidden bg-[var(--d-surface)] py-24 md:py-32">
          <div className="d-wrap flex flex-wrap items-end justify-between gap-6">
            <div className="d-reveal">
              <Eyebrow>Opiniones</Eyebrow>
              <h2 className="d-serif mt-4 text-5xl font-light leading-[1.02] sm:text-6xl">
                Lo que dicen <em className="text-[var(--d-accent)]">los pacientes.</em>
              </h2>
            </div>
            <div className="d-reveal text-right" style={{ "--d-delay": ".1s" } as React.CSSProperties}>
              <p className="d-serif text-7xl font-light leading-none">
                <span data-count={demo.rating.value} data-decimals="1">{demo.rating.value.toFixed(1)}</span>
              </p>
              <p className="mt-2 flex items-center justify-end gap-2 text-sm text-[var(--d-muted)]">
                <Stars className="text-[var(--d-accent)]" /> {demo.rating.count} reseñas en {demo.rating.source}
              </p>
            </div>
          </div>
          <div className="mt-14 space-y-4">
            {reviewRows.map((row, ri) => (
              <div key={ri} className="d-marquee-mask overflow-hidden">
                <div className={ri === 0 ? "d-marquee" : "d-marquee-r"} style={{ "--d-speed": `${row.length * 14}s` } as React.CSSProperties}>
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} className="flex shrink-0 gap-4 pr-4" aria-hidden={k > 0}>
                      {row.map((r, i) => (
                        <blockquote key={i} className="w-[320px] shrink-0 rounded-[28px] bg-[var(--d-bg)] p-7 sm:w-[400px]">
                          <Stars className="text-[var(--d-accent)]" />
                          <p className="d-serif mt-4 text-[1.55rem] leading-snug">“{r.text}”</p>
                          <footer className="mt-5 text-sm text-[var(--d-muted)]">
                            {r.author}
                            {r.when && <> · {r.when}</>}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {demo.rating.url && (
            <div className="d-wrap">
              <a
                href={demo.rating.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex items-center gap-1 text-sm font-medium text-[var(--d-accent)]"
              >
                Ver todas las reseñas en {demo.rating.source} <ArrowUpRight className="size-4" />
              </a>
            </div>
          )}
        </section>

        {/* Agenda */}
        <section id="agenda" className="d-grain scroll-mt-16 bg-[var(--d-dark)] text-[var(--d-on-dark)]">
          <div className="d-wrap grid gap-12 py-24 md:py-32 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="d-reveal">
              <Eyebrow light>Agenda</Eyebrow>
              <h2 className="d-serif mt-4 text-5xl font-light leading-[1.02] sm:text-6xl">
                Agenda tu cita <em className="text-[color-mix(in_srgb,var(--d-accent)_70%,white)]">en un minuto.</em>
              </h2>
              <p className="mt-6 opacity-75">Elige tratamiento, ciudad, día y hora. Te confirmamos por WhatsApp.</p>
              {demo.deposit && <p className="mt-4 text-sm opacity-60">{demo.deposit}</p>}
              <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4">
                <MessageCircle className="size-4" /> ¿Prefieres escribirnos? {demo.contact.whatsappLabel}
              </a>
            </div>
            <div className="d-reveal" style={{ "--d-delay": ".12s" } as React.CSSProperties}>
              <Booking demo={demo} />
            </div>
          </div>
        </section>

        {/* Ubicación */}
        <section id="visitanos" className="d-wrap scroll-mt-20 py-24 md:py-32">
          <div className="grid gap-12 md:grid-cols-2">
            <div className="d-reveal">
              <Eyebrow>Ubicación</Eyebrow>
              <h2 className="d-serif mt-4 text-5xl font-light leading-[1.02] sm:text-6xl">
                <em className="text-[var(--d-accent)]">Visítanos.</em>
              </h2>
              {main && (
                <div className="mt-10">
                  <p className="font-medium">{main.city}</p>
                  <p className="mt-1 text-[var(--d-muted)]">{main.address}</p>
                  <p className="mt-1 text-sm text-[var(--d-muted)]">{main.scheduleLabel}</p>
                </div>
              )}
              {demo.locations
                .filter((l) => !l.address)
                .map((l) => (
                  <div key={l.id} className="mt-6">
                    <p className="font-medium">{l.city}</p>
                    <p className="mt-1 text-sm text-[var(--d-muted)]">{l.scheduleLabel}. Consulta las fechas en la agenda.</p>
                  </div>
                ))}
              <div className="mt-10 flex flex-wrap gap-3">
                <a href={wa} target="_blank" rel="noopener noreferrer" className="d-btn">
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
                {demo.contact.instagram && (
                  <a href={demo.contact.instagram.url} target="_blank" rel="noopener noreferrer" className="d-btn-ghost">
                    <Instagram className="size-4" /> {demo.contact.instagram.handle}
                  </a>
                )}
              </div>
            </div>
            {main?.mapQuery && (
              <div
                className="d-reveal aspect-[4/3] overflow-hidden rounded-[32px] border border-[var(--d-line)] md:aspect-auto md:min-h-[400px]"
                style={{ "--d-delay": ".1s" } as React.CSSProperties}
              >
                <iframe
                  title={`Mapa: ${main.address}`}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(main.mapQuery)}&output=embed`}
                  className="h-full w-full grayscale-[60%] sepia-[20%]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--d-line)]">
        <div className="d-wrap flex flex-col gap-8 py-12 text-sm text-[var(--d-muted)] md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <Mark className="h-10 w-auto" />
            <div>
              <p className="d-serif text-2xl text-[var(--d-ink)]">{p.fullName ?? p.name}</p>
              <p className="mt-1">{demo.business}</p>
              <p className="mt-3 text-xs">{p.credentials.map((c) => `${c.label} ${c.value}`).join(" · ")}</p>
            </div>
          </div>
          {demo.disclaimer && <p className="max-w-md text-xs">{demo.disclaimer}</p>}
        </div>
      </footer>

      {/* Firma de la propuesta */}
      <div className="bg-[var(--d-dark)] text-[var(--d-on-dark)]">
        <div className="d-wrap flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
          <p className="text-sm opacity-80">
            Propuesta diseñada por <strong>Webi Studio</strong>: sitio web y agenda de citas en línea.
          </p>
          <div className="flex gap-4 text-sm">
            <a href={pitch} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Quiero mi sitio
            </a>
            <a href={SITE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 opacity-70">
              webistudio.net
            </a>
          </div>
        </div>
      </div>

      {/* Botón flotante en celular */}
      <a
        href="#agenda"
        className="d-btn !fixed bottom-4 left-4 right-4 z-40 sm:!hidden"
        aria-label="Agenda tu cita"
      >
        Agenda tu cita
      </a>
    </div>
  )
}
