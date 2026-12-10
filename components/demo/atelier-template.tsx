import { Manrope, Oswald } from "next/font/google"
import { ArrowRight, ArrowUpRight, Camera, Instagram, MapPin, MessageCircle } from "lucide-react"
import type { DemoFurniture } from "@/lib/demos"
import type { DemoPhotoSlot } from "@/lib/demos/types"
import { whatsappLink } from "@/lib/site"
import { BudgetForm } from "./budget-form"
import { DemoMotion } from "./effects"

// Estética "atelier": la web es el logo de ILD llevado a pantalla. Fondo carbón, bloques de piedra
// gris con textura, un cuadrado de oro cepillado, tipografía condensada como la de "MUEBLES".
// Los ambientes son puertas de mueble que se abren.
const display = Oswald({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-at-display", display: "swap" })
const body = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-at-body", display: "swap" })

const delay = (s: number) => ({ "--d-delay": `${s}s` }) as React.CSSProperties

// Grano para la piedra y el metal (ruido SVG en data URI, sin imágenes)
const NOISE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .38 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
  )
const BRUSHED =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='b'><feTurbulence type='fractalNoise' baseFrequency='.004 .9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(#b)'/></svg>`
  )

/** El logo de ILD redibujado en vector: cada bloque es una pieza que entra a su lugar */
function IldLogo({ animate = false, className = "", withText = true }: { animate?: boolean; className?: string; withText?: boolean }) {
  const a = (n: number) => (animate ? { className: `at-piece at-p${n}` } : {})
  return (
    <svg viewBox={withText ? "195 185 670 600" : "195 185 650 600"} className={className} role="img" aria-label="ILD Muebles">
      <defs>
        <linearGradient id="at-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9c063" />
          <stop offset=".45" stopColor="#c9952f" />
          <stop offset=".7" stopColor="#e2b44c" />
          <stop offset="1" stopColor="#b8862c" />
        </linearGradient>
        <linearGradient id="at-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a1978a" />
          <stop offset="1" stopColor="#887e6f" />
        </linearGradient>
        <pattern id="at-grain" width="220" height="220" patternUnits="userSpaceOnUse">
          <image href={NOISE} width="220" height="220" />
        </pattern>
        <filter id="at-shadow" x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="4" dy="8" stdDeviation="8" floodColor="#000" floodOpacity=".45" />
        </filter>
      </defs>
      <g filter="url(#at-shadow)">
        <g {...a(1)}>
          <rect x="210" y="198" width="175" height="167" fill="url(#at-gold)" />
          <rect x="210" y="198" width="175" height="167" fill="url(#at-grain)" opacity=".5" />
        </g>
        <g {...a(2)}>
          <path d="M210 398H385V770H262Q210 770 210 718Z" fill="url(#at-stone)" />
          <path d="M210 398H385V770H262Q210 770 210 718Z" fill="url(#at-grain)" />
        </g>
        <g {...a(3)}>
          <path d="M416 198H568V500H826V628H416Z" fill="url(#at-stone)" />
          <path d="M416 198H568V500H826V628H416Z" fill="url(#at-grain)" />
        </g>
        <g {...a(4)}>
          <path d="M598 198H774Q826 198 826 250V468H598ZM684 298V370H735V313Q735 298 720 298Z" fill="url(#at-stone)" fillRule="evenodd" />
          <path d="M598 198H774Q826 198 826 250V468H598ZM684 298V370H735V313Q735 298 720 298Z" fill="url(#at-grain)" fillRule="evenodd" />
        </g>
        {withText && (
          <g {...a(5)}>
            <text x="414" y="768" textLength="400" lengthAdjust="spacingAndGlyphs" fill="url(#at-gold)" style={{ font: "600 128px var(--font-at-display), sans-serif" }}>
              MUEBLES
            </text>
            <text x="826" y="700" fill="url(#at-gold)" style={{ font: "500 44px var(--font-at-display), sans-serif" }}>
              ®
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}

function Photo({ slot, className = "" }: { slot: DemoPhotoSlot; className?: string }) {
  if (slot.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={slot.src} alt={slot.label} className={`h-full w-full object-cover ${className}`} loading="lazy" />
  }
  return (
    <div className={`at-photo flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${className}`} role="img" aria-label={`Aquí va tu foto: ${slot.label}`}>
      <Camera className="size-7 stroke-[1.2]" />
      <span className="font-[family-name:var(--font-at-display)] text-sm uppercase tracking-[0.24em]">Aquí va tu foto</span>
      <span className="text-xs opacity-75">{slot.label}</span>
    </div>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-[var(--a-muted)]">
      <span className="at-gold h-3 w-3 shrink-0" aria-hidden />
      {children}
    </p>
  )
}

function Title({ title, em, className = "" }: { title: string; em: string; className?: string }) {
  return (
    <h2 className={`at-display text-[clamp(2.6rem,6.4vw,5.2rem)] leading-[0.95] ${className}`}>
      {title}
      <br />
      <span className="at-gold-text">{em}</span>
    </h2>
  )
}

/** Plano de una cocina que se dibuja sola y después se "fabrica": aparecen la piedra y las manijas */
function KitchenPlan() {
  const L = (props: React.SVGProps<SVGPathElement>) => <path pathLength={1} className="at-draw" {...props} />
  const base = [80, 200, 320, 440]
  const upper = [80, 240, 400]
  return (
    <svg viewBox="0 0 800 470" className="h-auto w-full" role="img" aria-label="Plano de una cocina a medida que se dibuja y se completa">
      <defs>
        <pattern id="at-grain2" width="220" height="220" patternUnits="userSpaceOnUse">
          <image href={NOISE} width="220" height="220" />
        </pattern>
      </defs>
      {/* Piezas (se rellenan después del dibujo) */}
      <g className="at-fill">
        {upper.map((x) => (
          <rect key={`u${x}`} x={x + 3} y="63" width="154" height="104" fill="#958b7a" />
        ))}
        {base.map((x) => (
          <rect key={`b${x}`} x={x + 3} y="273" width="114" height="114" fill="#958b7a" />
        ))}
        <rect x="583" y="63" width="114" height="164" fill="#958b7a" />
        <rect x="583" y="233" width="114" height="154" fill="#958b7a" />
        <rect x="70" y="255" width="500" height="15" fill="#efece4" />
        <rect x="80" y="63" width="620" height="324" fill="url(#at-grain2)" />
      </g>
      <g className="at-handles">
        {upper.map((x) => (
          <rect key={`hu${x}`} x={x + 55} y="152" width="50" height="4" fill="url(#at-gold)" />
        ))}
        {base.map((x) => (
          <rect key={`hb${x}`} x={x + 35} y="283" width="50" height="4" fill="url(#at-gold)" />
        ))}
        <rect x="592" y="190" width="4" height="60" fill="url(#at-gold)" />
      </g>

      {/* Líneas del plano */}
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <L d="M20 400H780" />
        {upper.map((x, i) => (
          <L key={`lu${x}`} d={`M${x} 60H${x + 160}V170H${x}Z`} style={delay(0.1 + i * 0.08)} />
        ))}
        <L d="M70 255H570V270H70Z" style={delay(0.35)} />
        {base.map((x, i) => (
          <L key={`lb${x}`} d={`M${x} 270H${x + 120}V390H${x}Z`} style={delay(0.4 + i * 0.08)} />
        ))}
        <L d="M80 390V400M560 390V400" />
        <L d="M580 60H700V400H580ZM580 230H700" style={delay(0.7)} />
      </g>
      {/* Cotas */}
      <g fill="none" stroke="var(--a-gold)" strokeWidth="1" className="at-cotas">
        <L d="M80 32H700M80 24V40M700 24V40" style={delay(0.9)} />
        <L d="M740 60V400M732 60H748M732 400H748" style={delay(1)} />
        <L d="M40 270V400M32 270H48M32 400H48" style={delay(1.1)} />
      </g>
      <g className="at-cotas-txt" fill="var(--a-gold)" style={{ font: "500 13px var(--font-at-display), sans-serif", letterSpacing: ".14em" }}>
        <text x="390" y="22" textAnchor="middle">3,20 M</text>
        <text x="760" y="235" transform="rotate(90 760 235)" textAnchor="middle">2,40 M</text>
        <text x="22" y="340" transform="rotate(-90 22 340)" textAnchor="middle">0,90 M</text>
      </g>
    </svg>
  )
}

export function AtelierTemplate({ demo }: { demo: DemoFurniture }) {
  const t = demo.theme
  const h = demo.hero
  const wa = `https://wa.me/${demo.contact.whatsapp}?text=${encodeURIComponent(`Hola ${demo.brand}! Quiero consultar por un mueble a medida.`)}`
  const pitch = whatsappLink(`Hola Jonathan! Vi la propuesta de sitio para ${demo.business}`)

  const vars = {
    "--a-bg": t.bg,
    "--a-surface": t.surface,
    "--a-ink": t.ink,
    "--a-muted": t.muted,
    "--a-stone": t.stone,
    "--a-gold": t.gold,
    "--a-line": `color-mix(in srgb, ${t.ink} 14%, transparent)`,
  } as React.CSSProperties

  return (
    <div className={`${display.variable} ${body.variable} at min-h-screen overflow-x-clip bg-[var(--a-bg)] text-[var(--a-ink)]`} style={vars}>
      <DemoMotion />
      <style>{`
        html, html[data-theme] { background: ${t.bg}; }
        .at { font-family: var(--font-at-body), system-ui, sans-serif; font-weight: 400; }
        .at ::selection { background: ${t.gold}; color: ${t.bg}; }
        .at .d-wrap { width: 100%; max-width: 1320px; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 3.5rem); }
        .at .at-display { font-family: var(--font-at-display), system-ui, sans-serif; font-weight: 500; text-transform: uppercase; letter-spacing: .01em; }
        .at .at-gold { background: url("${BRUSHED}"), linear-gradient(100deg, #b8862c, #e9c063 35%, #c9952f 62%, #e5b851 85%, #b8862c); background-size: 300px 300px, 100% 100%; }
        .at .at-gold-text { background: linear-gradient(100deg, #b8862c, #e9c063 35%, #c9952f 62%, #e5b851 85%, #b8862c); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .at .at-stone { background-color: ${t.stone}; background-image: url("${NOISE}"), linear-gradient(180deg, #a1978a, #887e6f); }
        .at .at-grain { position: relative; }
        .at .at-grain::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: url("${NOISE}"); opacity: .35; mix-blend-mode: overlay; }
        .at .at-photo { color: ${t.muted}; background: ${t.surface}; background-image: url("${NOISE}"); outline: 1px solid var(--a-line); outline-offset: -14px; }

        .at .at-btn { position: relative; display: inline-flex; align-items: center; gap: .75rem; padding: 1.05rem 1.8rem; color: ${t.bg};
          font-family: var(--font-at-display), sans-serif; font-weight: 500; font-size: .95rem; text-transform: uppercase; letter-spacing: .18em;
          background: url("${BRUSHED}"), linear-gradient(100deg, #b8862c, #e9c063 35%, #c9952f 62%, #e5b851 85%, #b8862c);
          background-size: 300px 300px, 220% 100%; background-position: 0 0, 0 0; transition: background-position .8s ease; }
        .at .at-btn:hover { background-position: 0 0, 100% 0; }
        .at .at-btn svg { transition: transform .4s ease; }
        .at .at-btn:hover svg { transform: translateX(4px); }
        .at .at-ghost { display: inline-flex; align-items: center; gap: .75rem; padding: 1.05rem 1.6rem; border: 1px solid var(--a-line);
          font-family: var(--font-at-display), sans-serif; font-size: .95rem; text-transform: uppercase; letter-spacing: .18em; transition: border-color .3s; }
        .at .at-ghost:hover { border-color: ${t.gold}; }

        /* Logo: cada pieza entra desde un lado distinto */
        @keyframes at-in1 { from { opacity: 0; transform: translate(-60px, -60px); } }
        @keyframes at-in2 { from { opacity: 0; transform: translateY(140px); } }
        @keyframes at-in3 { from { opacity: 0; transform: translateY(-140px); } }
        @keyframes at-in4 { from { opacity: 0; transform: translateX(140px); } }
        @keyframes at-in5 { from { opacity: 0; transform: translateY(30px); clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        .at .at-piece { transform-box: fill-box; animation: 1.3s cubic-bezier(.22,1,.36,1) both; }
        .at .at-p1 { animation-name: at-in1; animation-delay: 1s; }
        .at .at-p2 { animation-name: at-in2; animation-delay: .2s; }
        .at .at-p3 { animation-name: at-in3; animation-delay: .4s; }
        .at .at-p4 { animation-name: at-in4; animation-delay: .6s; }
        .at .at-p5 { animation-name: at-in5; animation-delay: 1.3s; animation-duration: 1.1s; }

        @keyframes at-up { from { opacity: 0; transform: translateY(105%); } to { opacity: 1; transform: none; } }
        @keyframes at-fade { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes at-marquee { to { transform: translateX(-50%); } }
        .at .at-line { display: block; animation: at-up 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .at .at-in { animation: at-fade 1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .at .at-marquee { display: flex; width: max-content; animation: at-marquee 50s linear infinite; }

        .js .at .d-reveal { opacity: 0; transform: translateY(28px); transition: opacity 1s cubic-bezier(.22,1,.36,1), transform 1s cubic-bezier(.22,1,.36,1); transition-delay: var(--d-delay, 0s); }
        .js .at .d-reveal.is-in { opacity: 1; transform: none; }

        /* Plano: las líneas se dibujan, después se rellena y aparecen las manijas */
        .js .at .at-plan .at-draw { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.4s cubic-bezier(.65,0,.35,1); transition-delay: var(--d-delay, 0s); }
        .js .at .at-plan.is-in .at-draw { stroke-dashoffset: 0; }
        .js .at .at-plan .at-fill { opacity: 0; transition: opacity 1.2s ease 1.9s; }
        .js .at .at-plan.is-in .at-fill { opacity: .9; }
        .js .at .at-plan .at-handles { opacity: 0; transform: translateY(6px); transition: opacity .8s ease 2.6s, transform .8s ease 2.6s; }
        .js .at .at-plan.is-in .at-handles { opacity: 1; transform: none; }
        .js .at .at-plan .at-cotas-txt { opacity: 0; transition: opacity .8s ease 1.6s; }
        .js .at .at-plan.is-in .at-cotas-txt { opacity: 1; }

        /* Ambientes: una puerta de mueble que se abre y deja ver la foto */
        .at .at-room { perspective: 1400px; }
        .at .at-door { transform-origin: left center; transition: transform 1.1s cubic-bezier(.65,0,.35,1), box-shadow 1.1s ease;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,.06); }
        .at .at-room:hover .at-door, .at .at-room:focus-within .at-door { transform: rotateY(-78deg); box-shadow: 30px 0 60px rgba(0,0,0,.5); }
        @media (hover: none) {
          .at .at-room.is-in .at-door { transform: rotateY(-62deg); transition-delay: calc(.6s + var(--d-delay, 0s)); }
        }

        .at .at-work img, .at .at-work .at-photo { transition: transform 1s cubic-bezier(.22,1,.36,1); }
        .at .at-work:hover img, .at .at-work:hover .at-photo { transform: scale(1.04); }

        @media (prefers-reduced-motion: reduce) {
          .at *, .at *::before, .at *::after { animation: none !important; transition: none !important; }
          .js .at .d-reveal { opacity: 1; transform: none; }
          .js .at .at-plan .at-draw { stroke-dashoffset: 0; }
          .js .at .at-plan .at-fill, .js .at .at-plan .at-handles, .js .at .at-plan .at-cotas-txt { opacity: 1; transform: none; }
        }
      `}</style>

      {/* Cartel de propuesta */}
      <div className="at-gold text-[#171813]">
        <div className="d-wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs font-medium">
          <span>
            Propuesta de diseño hecha por <strong className="font-semibold">Webi Studio</strong> para {demo.business}. No es el sitio oficial.
          </span>
          <a href={pitch} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
            Hablemos
          </a>
        </div>
      </div>

      {/* Navegación */}
      <header className="sticky top-0 z-30 border-b border-[var(--a-line)] bg-[color-mix(in_srgb,var(--a-bg)_88%,transparent)] backdrop-blur-md">
        <nav className="d-wrap flex h-[4.5rem] items-center justify-between gap-6">
          <a href="#inicio" aria-label={demo.brand} className="flex items-center gap-3">
            <IldLogo withText={false} className="h-10 w-auto" />
            <span className="at-display text-lg tracking-[0.28em]">Muebles</span>
          </a>
          <div className="hidden items-center gap-9 whitespace-nowrap text-[0.75rem] font-semibold uppercase tracking-[0.2em] lg:flex">
            <a href="#ambientes" className="hover:text-[var(--a-gold)]">Ambientes</a>
            <a href="#proceso" className="hover:text-[var(--a-gold)]">Cómo trabajamos</a>
            <a href="#trabajos" className="hover:text-[var(--a-gold)]">Trabajos</a>
            <a href="#donde" className="hover:text-[var(--a-gold)]">Dónde estamos</a>
          </div>
          <a href="#presupuesto" className="at-btn !px-5 !py-3 !text-[0.8rem]">
            Presupuesto
          </a>
        </nav>
      </header>

      <main id="inicio">
        {/* Hero: el logo se arma pieza por pieza */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(60% 70% at 75% 45%, color-mix(in srgb, ${t.gold} 10%, transparent), transparent 70%)` }}
            aria-hidden
          />
          <div className="at-grain pointer-events-none absolute inset-0" aria-hidden />
          <div className="d-wrap relative grid items-center gap-12 py-16 md:py-24 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[1.05fr_1fr]">
            <div className="order-2 lg:order-1">
              <div className="at-in" style={delay(0.3)}>
                <Eyebrow>{h.eyebrow}</Eyebrow>
              </div>
              <h1 className="at-display mt-7 text-[clamp(2.8rem,6.6vw,6rem)] leading-[0.95]">
                <span className="block overflow-hidden pb-1 pt-[0.14em] -mt-[0.14em]">
                  <span className="at-line" style={delay(0.5)}>{h.title[0]}</span>
                </span>
                <span className="block overflow-hidden pb-2">
                  <span className="at-line at-gold-text" style={delay(0.65)}>{h.title[1]}</span>
                </span>
              </h1>
              <p className="at-in mt-7 max-w-lg text-lg leading-relaxed text-[var(--a-muted)]" style={delay(0.85)}>
                {h.intro}
              </p>
              <div className="at-in mt-10 flex flex-wrap gap-4" style={delay(1)}>
                <a href="#presupuesto" className="at-btn">
                  Pedí tu presupuesto <ArrowRight className="size-4" />
                </a>
                <a href="#trabajos" className="at-ghost">
                  Ver trabajos
                </a>
              </div>
            </div>
            <div className="order-1 mx-auto w-full max-w-[min(78vw,540px)] lg:order-2">
              <IldLogo animate className="h-auto w-full" />
            </div>
          </div>
        </section>

        {/* Cinta */}
        <div className="overflow-hidden border-y border-[var(--a-line)] py-5" aria-hidden>
          <div className="at-marquee">
            {[0, 1].map((k) => (
              <div key={k} className="flex">
                {["Cocinas", "Vestidores", "Placares", "Living", "Racks", "Bibliotecas", "Baños", "Locales comerciales"].map((w) => (
                  <span key={w} className="at-display flex items-center gap-8 pr-8 text-2xl font-light tracking-[0.12em] text-[var(--a-muted)] md:text-3xl">
                    {w}
                    <span className="at-gold h-3 w-3" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 01 Ambientes: puertas */}
        <section id="ambientes" className="scroll-mt-20 py-24 md:py-32">
          <div className="d-wrap">
            <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
              <div className="d-reveal">
                <Eyebrow>01 — Ambientes</Eyebrow>
                <Title title="Abrí la puerta" em="a tu próximo mueble." className="mt-6" />
              </div>
              <p className="d-reveal max-w-md text-lg leading-relaxed text-[var(--a-muted)]" style={delay(0.1)}>
                Cada mueble se diseña para el lugar exacto donde va. Pasá el mouse por cada puerta y mirá lo que hay detrás.
              </p>
            </div>
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {demo.rooms.map((r, i) => (
                <a key={r.id} href="#presupuesto" className="at-room d-reveal group block" style={delay(i * 0.1)}>
                  <div className="relative aspect-[3/4]">
                    <div className="absolute inset-0">
                      <Photo slot={r.photo} />
                    </div>
                    <div className="at-door at-stone absolute inset-0 flex flex-col justify-between p-6">
                      <span className="at-display text-lg text-[#171813]/60">0{i + 1}</span>
                      <span className="at-gold absolute right-5 top-1/2 h-24 w-1.5 -translate-y-1/2" aria-hidden />
                      <span className="at-display text-4xl text-[#171813]/85">{r.name}</span>
                    </div>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="at-display text-2xl">{r.name}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--a-muted)]">{r.text}</p>
                    </div>
                    <ArrowUpRight className="mt-1 size-5 shrink-0 text-[var(--a-gold)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 02 Del plano al mueble */}
        <section id="proceso" className="scroll-mt-20 bg-[var(--a-surface)] py-24 md:py-32">
          <div className="d-wrap grid items-center gap-16 lg:grid-cols-[1fr_1.25fr]">
            <div>
              <div className="d-reveal">
                <Eyebrow>{demo.process.eyebrow}</Eyebrow>
                <Title title={demo.process.title} em={demo.process.em} className="mt-6" />
              </div>
              <ol className="mt-12 grid gap-7">
                {demo.process.steps.map((s, i) => (
                  <li key={s.title} className="d-reveal flex gap-5 border-t border-[var(--a-line)] pt-6" style={delay(i * 0.1)}>
                    <span className="at-display text-3xl font-light text-[var(--a-gold)]">0{i + 1}</span>
                    <div>
                      <h3 className="at-display text-2xl">{s.title}</h3>
                      <p className="mt-1 leading-relaxed text-[var(--a-muted)]">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="at-plan d-reveal text-[var(--a-ink)]">
              <KitchenPlan />
              <p className="mt-4 text-center text-xs uppercase tracking-[0.28em] text-[var(--a-muted)]">Del plano a tu cocina</p>
            </div>
          </div>
        </section>

        {/* 03 Trabajos */}
        <section id="trabajos" className="scroll-mt-20 py-24 md:py-32">
          <div className="d-wrap">
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div className="d-reveal">
                <Eyebrow>{demo.works.eyebrow}</Eyebrow>
                <Title title={demo.works.title} em={demo.works.em} className="mt-6" />
              </div>
              <a href={demo.instagram.url} target="_blank" rel="noopener noreferrer" className="at-ghost d-reveal">
                <Instagram className="size-4" /> Más en {demo.instagram.handle}
              </a>
            </div>
            <div className="mt-16 grid auto-rows-[220px] grid-cols-2 gap-4 md:auto-rows-[260px] md:grid-cols-4">
              {demo.works.items.map((w, i) => {
                const span = ["col-span-2 row-span-2", "", "row-span-2", "", "col-span-2", "col-span-2 md:col-span-1"][i] ?? ""
                return (
                  <div key={i} className={`at-work d-reveal overflow-hidden ${span}`} style={delay((i % 4) * 0.08)}>
                    <Photo slot={w} />
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* 04 Dónde estamos: dos bloques, como el logo */}
        <section id="donde" className="scroll-mt-20 bg-[var(--a-surface)] py-24 md:py-32">
          <div className="d-wrap">
            <div className="d-reveal">
              <Eyebrow>{demo.places.eyebrow}</Eyebrow>
              <Title title={demo.places.title} em={demo.places.em} className="mt-6" />
            </div>
            <div className="mt-16 grid gap-5 md:grid-cols-[auto_1fr_1fr]">
              <div className="at-gold d-reveal hidden aspect-square w-40 md:block" aria-hidden />
              {demo.places.items.map((p, i) => (
                <a
                  key={p.city}
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.city}, ${p.region}, Argentina`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`at-stone d-reveal group relative flex min-h-[260px] flex-col justify-between p-8 text-[#171813] ${i === 1 ? "md:rounded-tr-[56px]" : "md:rounded-bl-[56px]"}`}
                  style={delay(0.1 + i * 0.1)}
                >
                  <div className="flex items-start justify-between">
                    <MapPin className="size-6" />
                    <ArrowUpRight className="size-5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] opacity-70">{p.region}</p>
                    <h3 className="at-display mt-2 text-[clamp(2.2rem,4vw,3.4rem)] leading-none">{p.city}</h3>
                    <p className="mt-3 max-w-xs opacity-80">{p.text}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 05 Presupuesto */}
        <section id="presupuesto" className="scroll-mt-20 py-24 md:py-32">
          <div className="d-wrap grid gap-14 lg:grid-cols-[1fr_1.4fr]">
            <div className="d-reveal">
              <Eyebrow>{demo.budget.eyebrow}</Eyebrow>
              <Title title={demo.budget.title} em={demo.budget.em} className="mt-6" />
              <p className="mt-6 max-w-sm text-lg leading-relaxed text-[var(--a-muted)]">{demo.budget.note}</p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-3 text-lg hover:text-[var(--a-gold)]">
                <MessageCircle className="size-5 text-[var(--a-gold)]" /> {demo.contact.whatsappLabel}
              </a>
            </div>
            <div className="d-reveal" style={delay(0.1)}>
              <BudgetForm rooms={demo.budget.rooms} cities={demo.budget.cities} whatsapp={demo.contact.whatsapp} business={demo.brand} />
            </div>
          </div>
        </section>

        {/* Instagram */}
        <section className="border-t border-[var(--a-line)]">
          <a href={demo.instagram.url} target="_blank" rel="noopener noreferrer" className="d-wrap group flex flex-wrap items-center justify-between gap-6 py-14">
            <p className="at-display text-[clamp(1.8rem,4vw,3.2rem)] leading-tight">
              {demo.instagram.followersLabel} <span className="text-[var(--a-muted)]">ya siguen</span>
              <br />
              <span className="at-gold-text">nuestros trabajos.</span>
            </p>
            <span className="at-ghost">
              <Instagram className="size-4" /> {demo.instagram.handle} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </section>
      </main>

      <footer className="border-t border-[var(--a-line)] bg-[var(--a-surface)]">
        <div className="d-wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <IldLogo className="h-24 w-auto" />
            <p className="mt-5 max-w-xs text-[var(--a-muted)]">{demo.footer.line}</p>
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--a-gold)]">Dónde estamos</p>
            {demo.places.items.map((p) => (
              <p key={p.city} className="text-[var(--a-muted)]">
                {p.city}, {p.region}
              </p>
            ))}
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[var(--a-gold)]">Contacto</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="text-[var(--a-muted)] hover:text-[var(--a-ink)]">
              WhatsApp {demo.contact.whatsappLabel}
            </a>
            <a href={demo.instagram.url} target="_blank" rel="noopener noreferrer" className="text-[var(--a-muted)] hover:text-[var(--a-ink)]">
              Instagram {demo.instagram.handle}
            </a>
          </div>
        </div>
        <div className="border-t border-[var(--a-line)]">
          <div className="d-wrap flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-[var(--a-muted)]">
            <p>
              © {new Date().getFullYear()} {demo.business}
            </p>
            <p>
              Propuesta diseñada por <strong className="font-semibold">Webi Studio</strong>.{" "}
              <a href={pitch} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                Hablemos
              </a>
            </p>
          </div>
        </div>
      </footer>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-[#06301a] shadow-[0_10px_30px_-8px_rgba(0,0,0,.6)] transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="size-6" />
      </a>
    </div>
  )
}
