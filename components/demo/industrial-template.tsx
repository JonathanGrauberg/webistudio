import { Barlow, Barlow_Condensed } from "next/font/google"
import { ArrowRight, ArrowUpRight, Biohazard, Camera, ClipboardCheck, Container, Drill, Droplets, Facebook, Gauge, Mail, MapPin, MessageCircle, Phone, Recycle, Sprout, Truck, Waves } from "lucide-react"
import type { DemoIndustrial } from "@/lib/demos"
import type { DemoPhotoSlot } from "@/lib/demos/types"
import { whatsappLink } from "@/lib/site"
import { DemoMotion } from "./effects"
import { QuoteForm } from "./quote-form"

// Estética "industrial": azul noche, amarillo de seguridad y tipografía condensada de cartel vial.
// Pensada para empresas de servicios (oil & gas, logística, construcción): la flota y la guardia
// son las protagonistas, y el objetivo es que pidan cotización.
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-in-display",
  display: "swap",
})
const body = Barlow({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-in-body",
  display: "swap",
})

const delay = (s: number) => ({ "--d-delay": `${s}s` }) as React.CSSProperties

function CraneIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3 21h9M5 21V8l3-5 13 4M8 3v18M5 8h3M21 7v5" />
      <path d="M19.5 12h3v2.5h-3z" />
    </svg>
  )
}

const ICONS = {
  crane: CraneIcon,
  truck: Truck,
  rent: Container,
  field: Drill,
  recycle: Recycle,
  sprout: Sprout,
  hazard: Biohazard,
  clipboard: ClipboardCheck,
  droplets: Droplets,
  gauge: Gauge,
  waves: Waves,
}

function Photo({ slot, className = "" }: { slot: DemoPhotoSlot; className?: string }) {
  if (slot.src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={slot.src} alt={slot.label} className={`h-full w-full object-cover ${className}`} loading="lazy" />
  }
  return (
    <div className={`in-photo flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${className}`} role="img" aria-label={`Aquí va tu foto: ${slot.label}`}>
      <Camera className="size-7 stroke-[1.3]" />
      <span className="font-[family-name:var(--font-in-display)] text-sm font-semibold uppercase tracking-[0.2em]">Aquí va tu foto</span>
      <span className="text-xs opacity-75">{slot.label}</span>
    </div>
  )
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.26em] ${light ? "text-[color-mix(in_srgb,var(--d-on-dark)_70%,transparent)]" : "text-[var(--d-muted)]"}`}>
      <span className="h-2 w-2 shrink-0 bg-[var(--d-accent)]" aria-hidden />
      {children}
    </p>
  )
}

function Title({ title, em, light = false, className = "" }: { title: string; em: string; light?: boolean; className?: string }) {
  return (
    <h2 className={`in-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.92] ${className}`}>
      {title}
      <br />
      <span className={light ? "text-[var(--d-accent)]" : "in-em"}>{em}</span>
    </h2>
  )
}

/** Bombeador ("cigüeña") en línea, cabeceando: el ícono de Vaca Muerta */
function Pumpjack() {
  return (
    <svg viewBox="0 0 520 380" className="h-auto w-full" aria-hidden>
      <defs>
        <pattern id="in-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="1" opacity=".25" />
        </pattern>
      </defs>
      {/* Bardas al fondo */}
      <path d="M0 300 L60 288 L90 292 L140 270 L200 276 L230 262 L300 268 L340 254 L400 262 L450 250 L520 258" fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="1.2" />
      {/* Torre de iluminación a lo lejos */}
      <g stroke="currentColor" strokeOpacity=".35" strokeWidth="1.2" fill="none">
        <line x1="470" y1="320" x2="470" y2="200" />
        <rect x="456" y="192" width="28" height="10" />
        <line x1="462" y1="320" x2="470" y2="290" />
        <line x1="478" y1="320" x2="470" y2="290" />
      </g>
      <g className="in-glow">
        <path d="M456 202 L400 320 L540 320 L484 202 Z" fill="var(--d-accent)" opacity=".07" />
      </g>

      {/* Varilla (sube y baja con el balancín) */}
      <g className="in-rod">
        <rect x="95" y="208" width="3" height="110" fill="currentColor" opacity=".8" />
        <line x1="96.5" y1="192" x2="96.5" y2="210" stroke="currentColor" strokeWidth="1.5" />
      </g>
      {/* Boca de pozo */}
      <g fill="var(--d-dark)" stroke="currentColor" strokeWidth="1.6">
        <rect x="80" y="292" width="33" height="28" />
        <line x1="74" y1="300" x2="119" y2="300" />
      </g>

      {/* Base */}
      <rect x="130" y="306" width="300" height="14" fill="url(#in-hatch)" stroke="currentColor" strokeWidth="1.6" />
      {/* Torre (poste Sansón) */}
      <g stroke="currentColor" strokeWidth="2" fill="none">
        <line x1="205" y1="306" x2="262" y2="152" />
        <line x1="322" y1="306" x2="262" y2="152" />
        <line x1="224" y1="255" x2="301" y2="255" />
      </g>
      {/* Manivela con contrapeso */}
      <g className="in-crank">
        <rect x="372" y="262" width="56" height="16" fill="var(--d-accent)" />
        <circle cx="400" cy="270" r="22" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </g>
      <circle cx="400" cy="270" r="5" fill="currentColor" />
      <rect x="380" y="270" width="40" height="36" fill="var(--d-dark)" stroke="currentColor" strokeWidth="1.6" />

      {/* Balancín con cabeza de caballo */}
      <g className="in-beam">
        <rect x="112" y="144" width="270" height="14" fill="var(--d-dark)" stroke="currentColor" strokeWidth="2" />
        <path d="M120 140 Q76 150 88 196 L106 192 Q98 158 124 160 Z" fill="var(--d-accent)" />
        <line x1="372" y1="158" x2="392" y2="250" stroke="currentColor" strokeWidth="2" />
      </g>
      <circle cx="262" cy="151" r="6" fill="var(--d-accent)" stroke="currentColor" strokeWidth="1.5" />

      {/* Suelo */}
      <line x1="0" y1="320" x2="520" y2="320" stroke="currentColor" strokeWidth="1.6" />
      <rect x="0" y="321" width="520" height="60" fill="var(--d-dark)" />
      <line x1="0" y1="334" x2="520" y2="334" stroke="currentColor" strokeOpacity=".25" strokeDasharray="2 10" />
    </svg>
  )
}

/** Corredor Neuquén → Añelo con un camión recorriéndolo */
function RouteMap() {
  const route = "M470 330 C420 300 400 270 350 250 S260 210 230 170 S170 110 120 90"
  return (
    <svg viewBox="0 0 560 400" className="h-auto w-full" role="img" aria-label="Mapa del corredor entre la base Neuquén y la base Añelo, unos 100 km por Ruta 7">
      <defs>
        <pattern id="in-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="currentColor" strokeOpacity=".08" />
        </pattern>
        <pattern id="in-vm" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--d-accent)" strokeOpacity=".35" />
        </pattern>
      </defs>
      <rect width="560" height="400" fill="url(#in-grid)" />
      {/* Zona de Vaca Muerta (esquemática) */}
      <path d="M30 40 Q120 10 230 50 Q290 80 260 150 Q220 200 120 190 Q40 180 20 120 Z" fill="url(#in-vm)" stroke="var(--d-accent)" strokeOpacity=".4" strokeDasharray="4 6" />
      <text x="48" y="168" className="in-maplabel" fill="var(--d-accent)" fillOpacity=".8">VACA MUERTA</text>
      {/* Ríos Neuquén y Limay (esquemáticos) */}
      <path d="M140 20 C200 120 300 200 360 270 S470 370 540 380" fill="none" stroke="#5fa8d3" strokeOpacity=".35" strokeWidth="2" />
      <path d="M520 250 C490 290 470 320 480 400" fill="none" stroke="#5fa8d3" strokeOpacity=".25" strokeWidth="2" />

      {/* Ruta */}
      <path d={route} fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth="10" strokeLinecap="round" />
      <path d={route} fill="none" stroke="var(--d-accent)" strokeWidth="2" strokeDasharray="10 8" className="in-dash" />
      <g>
        <rect x="-9" y="-6" width="18" height="12" fill="var(--d-accent)" />
        <rect x="9" y="-3" width="6" height="9" fill="var(--d-accent)" />
        <animateMotion dur="9s" repeatCount="indefinite" rotate="auto-reverse" path={route} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
      </g>
      <text x="310" y="200" className="in-maplabel" fill="currentColor" fillOpacity=".7" transform="rotate(-28 310 200)">RUTA 7 · ≈100 KM</text>

      {/* Bases */}
      {[
        { x: 470, y: 330, name: "NEUQUÉN", coord: "38°58′S · 68°07′O", dx: -170, dy: 40 },
        { x: 120, y: 90, name: "AÑELO", coord: "38°20′S · 68°49′O", dx: 18, dy: -14 },
      ].map((b) => (
        <g key={b.name}>
          <circle cx={b.x} cy={b.y} r="20" fill="var(--d-accent)" opacity=".15" className="in-ping" style={{ transformOrigin: `${b.x}px ${b.y}px` }} />
          <circle cx={b.x} cy={b.y} r="7" fill="var(--d-accent)" stroke="var(--d-dark)" strokeWidth="3" />
          <text x={b.x + b.dx} y={b.y + b.dy} className="in-mapcity" fill="currentColor">{b.name}</text>
          <text x={b.x + b.dx} y={b.y + b.dy + 18} className="in-maplabel" fill="currentColor" fillOpacity=".6">{b.coord}</text>
        </g>
      ))}
    </svg>
  )
}

/** Corte de suelo: la pluma contaminada se achica y se vuelve verde mientras el pozo extrae */
function SoilArt() {
  return (
    <svg viewBox="0 0 520 380" className="h-auto w-full" aria-hidden>
      <defs>
        <pattern id="in-soil1" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="1" fill="currentColor" opacity=".22" />
          <circle cx="7" cy="8" r=".8" fill="currentColor" opacity=".18" />
        </pattern>
        <pattern id="in-soil2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <line x1="0" y1="0" x2="0" y2="9" stroke="currentColor" strokeOpacity=".14" />
        </pattern>
        <pattern id="in-soil3" width="16" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 6 Q4 2 8 6 T16 6" fill="none" stroke="currentColor" strokeOpacity=".16" />
        </pattern>
        <radialGradient id="in-plume">
          <stop offset="0" stopColor="#8a4a26" stopOpacity=".95" />
          <stop offset=".6" stopColor="#5e3520" stopOpacity=".7" />
          <stop offset="1" stopColor="#5e3520" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="in-plume-ok">
          <stop offset="0" style={{ stopColor: "var(--d-accent)" }} stopOpacity=".9" />
          <stop offset="1" style={{ stopColor: "var(--d-accent)" }} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Superficie con pasto */}
      <line x1="0" y1="110" x2="520" y2="110" stroke="currentColor" strokeWidth="1.6" />
      {Array.from({ length: 26 }, (_, i) => (
        <path key={i} d={`M${10 + i * 20} 110 l-3 -8 M${10 + i * 20} 110 l3 -10`} stroke="var(--d-accent)" strokeOpacity=".7" strokeWidth="1.3" />
      ))}
      {/* Capas */}
      <rect x="0" y="111" width="520" height="70" fill="url(#in-soil1)" />
      <line x1="0" y1="181" x2="520" y2="181" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 6" />
      <rect x="0" y="182" width="520" height="80" fill="url(#in-soil2)" />
      <line x1="0" y1="262" x2="520" y2="262" stroke="currentColor" strokeOpacity=".25" strokeDasharray="3 6" />
      <rect x="0" y="263" width="520" height="117" fill="url(#in-soil3)" />
      {/* Napa */}
      <path d="M0 292 Q40 284 80 292 T160 292 T240 292 T320 292 T400 292 T480 292 T560 292" fill="none" stroke="#5fa8d3" strokeOpacity=".7" strokeWidth="2" strokeDasharray="8 7" className="in-dash" />

      {/* Pluma contaminada: se achica y pasa de oscuro a verde */}
      <g className="in-plume" style={{ transformOrigin: "240px 225px" }}>
        <ellipse cx="240" cy="225" rx="150" ry="62" fill="url(#in-plume)" />
        <ellipse cx="240" cy="225" rx="150" ry="62" fill="url(#in-plume-ok)" className="in-plume-ok" />
      </g>

      {/* Pozo de extracción con gotas que suben */}
      <rect x="236" y="60" width="8" height="250" fill="var(--d-dark)" stroke="currentColor" strokeWidth="1.6" />
      <rect x="224" y="52" width="32" height="14" fill="var(--d-accent)" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx="240" cy="300" r="2.6" fill="var(--d-accent)" className="in-drop" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}
      {/* Tanque de tratamiento */}
      <path d="M256 59 H320 V96" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="306" y="70" width="70" height="40" fill="var(--d-dark)" stroke="currentColor" strokeWidth="1.6" />
      <rect x="306" y="88" width="70" height="22" fill="var(--d-accent)" opacity=".25" className="in-glow" />
      {/* Brote que crece */}
      <g className="in-sprout" style={{ transformOrigin: "440px 110px" }}>
        <path d="M440 110 V86" stroke="var(--d-accent)" strokeWidth="2.4" />
        <path d="M440 92 Q426 84 424 72 Q438 74 440 90 Z" fill="var(--d-accent)" />
        <path d="M440 88 Q454 78 458 66 Q442 68 440 86 Z" fill="var(--d-accent)" />
      </g>

      {/* Cotas tipo plano */}
      <g style={{ font: "600 11px var(--font-in-display), sans-serif", letterSpacing: ".18em" }} fill="currentColor" fillOpacity=".65">
        <text x="12" y="150">SUELO</text>
        <text x="12" y="230">SUBSUELO</text>
        <text x="12" y="320">NAPA</text>
        <line x1="392" y1="225" x2="470" y2="225" stroke="currentColor" strokeOpacity=".5" />
        <text x="474" y="229" fill="var(--d-accent)" fillOpacity="1">PLUMA</text>
      </g>
    </svg>
  )
}

/** Camión de vacío succionando de una pileta: el tanque se llena mientras la pileta baja */
function TankerArt() {
  const hose = "M452 262 C478 262 488 290 494 334"
  return (
    <svg viewBox="0 0 520 380" className="h-auto w-full" aria-hidden>
      <defs>
        <clipPath id="in-tank">
          <rect x="150" y="214" width="280" height="84" rx="40" />
        </clipPath>
        <clipPath id="in-pit">
          <path d="M462 321 H520 V360 H474 Z" />
        </clipPath>
        <pattern id="in-hatch2" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="1" opacity=".22" />
        </pattern>
      </defs>
      {/* Meseta patagónica y cigüeñas a lo lejos */}
      <path d="M0 252 H64 L88 236 H212 L234 252 H326 L350 226 H468 L490 252 H520" fill="none" stroke="currentColor" strokeOpacity=".22" strokeWidth="1.2" />
      {[[40, 262], [268, 260], [300, 266]].map(([x, y], i) => (
        <g key={i} stroke="currentColor" strokeOpacity=".3" strokeWidth="1.2" fill="none" transform={`translate(${x} ${y}) scale(${i === 0 ? 1 : 0.7})`}>
          <path d="M0 0 L8 -22 L16 0 M-6 -24 H26 M-6 -24 Q-12 -22 -10 -14" />
        </g>
      ))}

      {/* Tanque en corte: el líquido sube */}
      <rect x="150" y="214" width="280" height="84" rx="40" fill="var(--d-dark)" />
      <g clipPath="url(#in-tank)">
        <g className="in-fill">
          <rect x="140" y="250" width="310" height="60" fill="#5fa8d3" opacity=".55" />
          <path className="in-wave" d="M140 250 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V258 H140 Z" fill="#5fa8d3" opacity=".8" />
        </g>
      </g>
      <rect x="150" y="214" width="280" height="84" rx="40" fill="none" stroke="currentColor" strokeWidth="2" />
      {/* Cotas de nivel */}
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="186" x2={i % 2 ? 196 : 200} y1={232 + i * 16} y2={232 + i * 16} stroke="currentColor" strokeOpacity=".5" />
      ))}
      {/* Franjas de seguridad */}
      <rect x="226" y="204" width="128" height="10" fill="url(#in-hatch2)" stroke="currentColor" strokeWidth="1.4" />
      <rect x="282" y="196" width="18" height="8" fill="var(--d-accent)" />
      {/* Vacuómetro */}
      <circle cx="404" cy="232" r="13" fill="var(--d-bg, #fff)" stroke="currentColor" strokeWidth="1.6" />
      <line x1="404" y1="232" x2="404" y2="222" stroke="var(--d-accent)" strokeWidth="2.2" strokeLinecap="round" className="in-needle" />
      <circle cx="404" cy="232" r="2" fill="currentColor" />

      {/* Cabina */}
      <path d="M58 312 V262 Q58 246 74 244 L114 240 L138 262 V312 Z" fill="var(--d-dark)" stroke="currentColor" strokeWidth="2" />
      <path d="M78 252 L110 249 L126 266 H78 Z" fill="currentColor" opacity=".18" />
      <rect x="52" y="292" width="10" height="12" fill="var(--d-accent)" />
      <line x1="122" y1="232" x2="122" y2="246" stroke="currentColor" strokeWidth="3" />
      {/* Chasis y bomba */}
      <rect x="54" y="300" width="402" height="12" fill="var(--d-dark)" stroke="currentColor" strokeWidth="1.6" />
      <rect x="432" y="250" width="24" height="50" fill="var(--d-accent)" />
      <circle cx="444" cy="262" r="6" fill="var(--d-dark)" />
      {/* Ruedas */}
      {[100, 330, 380].map((x) => (
        <g key={x}>
          <circle cx={x} cy="318" r="17" fill="var(--d-dark)" stroke="currentColor" strokeWidth="2" />
          <circle cx={x} cy="318" r="6" fill="none" stroke="currentColor" strokeOpacity=".6" strokeWidth="1.4" />
        </g>
      ))}

      {/* Suelo y pileta */}
      <line x1="0" y1="320" x2="462" y2="320" stroke="currentColor" strokeWidth="1.6" />
      <rect x="0" y="321" width="520" height="60" fill="var(--d-dark)" />
      <line x1="0" y1="340" x2="460" y2="340" stroke="currentColor" strokeOpacity=".25" strokeDasharray="2 10" />
      <g clipPath="url(#in-pit)">
        <rect x="460" y="328" width="70" height="40" fill="#8a6a3a" opacity=".85" className="in-drain" />
      </g>
      <path d="M462 320 L474 360 H520" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <text x="478" y="374" style={{ font: "600 10px var(--font-in-display), sans-serif", letterSpacing: ".18em" }} fill="currentColor" fillOpacity=".6">PILETA</text>

      {/* Manguera con el fluido subiendo */}
      <path d={hose} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d={hose} fill="none" stroke="var(--d-dark)" strokeWidth="2" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} r="2.4" fill="#5fa8d3">
          <animateMotion dur="1.8s" begin={`${i * 0.6}s`} repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear" path={hose} />
        </circle>
      ))}
    </svg>
  )
}

/** Cobertura alrededor de la base: anillos cada 50 km y las ciudades donde trabajan */
function RadarMap({ center, points, regions = [], coast }: { center: { name: string; lat: number; lon: number }; points: { name: string; lat: number; lon: number }[]; regions?: { name: string; lat: number; lon: number }[]; coast?: [number, number][] }) {
  const W = 560
  const H = 420
  const KM = 111
  const cos = Math.cos((center.lat * Math.PI) / 180)
  const all = [center, ...points, ...regions]
  const xs = all.map((p) => (p.lon - center.lon) * KM * cos)
  const ys = all.map((p) => -(p.lat - center.lat) * KM)
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  const k = (Math.min(W, H) - 120) / span
  const ox = W / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * k
  const oy = H / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * k
  const proj = (p: { lat: number; lon: number }) => ({ x: ox + (p.lon - center.lon) * KM * cos * k, y: oy - (p.lat - center.lat) * KM * k })
  const c = proj(center)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Cobertura desde ${center.name}: ${points.map((p) => p.name).join(", ")}`}>
      <defs>
        <pattern id="in-grid2" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="currentColor" strokeOpacity=".07" />
        </pattern>
        <linearGradient id="in-sweep" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--d-accent)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--d-accent)" stopOpacity=".35" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#in-grid2)" />
      {coast && coast.length > 1 && (() => {
        const q = coast.map(([lat, lon]) => proj({ lat, lon }))
        const line = q.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
        const sea = `${line} L${W + 400} ${q[q.length - 1].y.toFixed(1)} L${W + 400} ${q[0].y.toFixed(1)} Z`
        return (
          <g>
            <path d={sea} fill="#5fa8d3" fillOpacity=".12" />
            <path d={line} fill="none" stroke="#5fa8d3" strokeOpacity=".7" strokeWidth="1.6" />
          </g>
        )
      })()}
      {regions.map((r) => {
        const p = proj(r)
        return (
          <text key={r.name} x={p.x} y={p.y} textAnchor="middle" className="in-maplabel" fill="currentColor" fillOpacity=".28" style={{ fontSize: 15, letterSpacing: ".4em" }}>
            {r.name}
          </text>
        )
      })}
      {[50, 100, 150].map((km) => (
        <g key={km}>
          <circle cx={c.x} cy={c.y} r={km * k} fill="none" stroke="currentColor" strokeOpacity=".16" strokeDasharray="3 6" />
          <text x={c.x} y={c.y + km * k - 6} textAnchor="middle" className="in-maplabel" fill="currentColor" fillOpacity=".4">{km} KM</text>
        </g>
      ))}
      {/* Barrido */}
      <g className="in-radar" style={{ transformOrigin: `${c.x}px ${c.y}px` }}>
        <path d={`M${c.x} ${c.y} L${c.x + 160 * k} ${c.y} A${160 * k} ${160 * k} 0 0 0 ${c.x + 160 * k * Math.cos(0.5)} ${c.y - 160 * k * Math.sin(0.5)} Z`} fill="url(#in-sweep)" />
      </g>
      {points.map((p) => {
        const q = proj(p)
        return (
          <g key={p.name}>
            <line x1={c.x} y1={c.y} x2={q.x} y2={q.y} stroke="var(--d-accent)" strokeOpacity=".35" strokeDasharray="4 5" className="in-dash" />
            <circle cx={q.x} cy={q.y} r="4.5" fill="currentColor" />
            <text x={q.x + 9} y={q.y + 4} className="in-maplabel" fill="currentColor" fillOpacity=".8">{p.name.toUpperCase()}</text>
          </g>
        )
      })}
      <circle cx={c.x} cy={c.y} r="22" fill="var(--d-accent)" opacity=".15" className="in-ping" style={{ transformOrigin: `${c.x}px ${c.y}px` }} />
      <circle cx={c.x} cy={c.y} r="8" fill="var(--d-accent)" stroke="var(--d-dark)" strokeWidth="3" />
      <text x={c.x - 12} y={c.y - 16} textAnchor="end" className="in-mapcity" fill="currentColor">{center.name.toUpperCase()}</text>
    </svg>
  )
}

export function IndustrialTemplate({ demo }: { demo: DemoIndustrial }) {
  const t = demo.theme
  const h = demo.hero
  const c = demo.contact
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hola ${demo.business}, quiero hacer una consulta.`)}` : undefined
  const nav = demo.nav ?? { fleet: "Flota", bases: "Bases" }
  const map = demo.map ?? { kind: "route" as const }
  const pitch = whatsappLink(`Hola Jonathan! Vi la propuesta de sitio para ${demo.business}`)
  // Celulares sin 0 → +54 9; fijos con 0 delante se marcan tal cual
  const tel = (p: string) => {
    const d = p.replace(/\D/g, "")
    return d.startsWith("0") ? `tel:${d}` : `tel:+549${d}`
  }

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
    "--d-line-dark": `color-mix(in srgb, ${t.onDark} 18%, transparent)`,
  } as React.CSSProperties

  const Brand = ({ className = "" }: { className?: string }) => (
    <span className={`flex items-baseline gap-2 ${className}`}>
      <span className="in-display text-2xl leading-none tracking-[0.06em]">{demo.brand}</span>
      {demo.brandSub && <span className="text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-[var(--d-accent)]">{demo.brandSub}</span>}
    </span>
  )

  const ticker = [...demo.ticker, ...demo.ticker]

  return (
    <div className={`${display.variable} ${body.variable} in min-h-screen overflow-x-clip bg-[var(--d-bg)] text-[var(--d-ink)]`} style={vars}>
      <DemoMotion />
      <style>{`
        html, html[data-theme] { background: ${t.dark}; }
        .in { font-family: var(--font-in-body), system-ui, sans-serif; font-weight: 400; }
        .in ::selection { background: ${t.accent}; color: ${t.onAccent}; }
        .in .d-wrap { width: 100%; max-width: 1320px; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 3.5rem); }
        .in .in-display { font-family: var(--font-in-display), system-ui, sans-serif; font-weight: 700; text-transform: uppercase; letter-spacing: .01em; }
        .in .in-em { color: transparent; -webkit-text-stroke: 1.5px var(--d-ink); }
        .in .in-maplabel { font-family: var(--font-in-display), sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .18em; }
        .in .in-mapcity { font-family: var(--font-in-display), sans-serif; font-size: 22px; font-weight: 800; letter-spacing: .08em; }

        .in .in-btn { position: relative; display: inline-flex; align-items: center; gap: .7rem; padding: 1rem 1.6rem;
          background: var(--d-accent); color: var(--d-on-accent); font-family: var(--font-in-display), sans-serif; font-weight: 700;
          font-size: .95rem; text-transform: uppercase; letter-spacing: .14em; overflow: hidden; isolation: isolate;
          clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%); transition: color .4s ease; }
        .in .in-btn::before { content: ""; position: absolute; inset: 0; z-index: -1; background: #fff;
          transform: translateY(101%); transition: transform .5s cubic-bezier(.77,0,.18,1); }
        .in .in-btn:hover::before { transform: none; }
        .in .in-btn svg { transition: transform .4s ease; }
        .in .in-btn:hover svg { transform: translateX(4px); }
        .in .in-ghost { display: inline-flex; align-items: center; gap: .7rem; padding: 1rem 1.4rem; border: 1px solid currentColor;
          font-family: var(--font-in-display), sans-serif; font-weight: 600; font-size: .95rem; text-transform: uppercase; letter-spacing: .14em;
          transition: background .3s ease, color .3s ease; }
        .in .in-ghost:hover { background: var(--d-on-dark); color: var(--d-dark); }

        .in .in-hazard { height: 10px; background: repeating-linear-gradient(-45deg, ${t.accent} 0 14px, ${t.dark} 14px 28px); }
        .in .in-blueprint { background-image:
          linear-gradient(color-mix(in srgb, ${t.onDark} 6%, transparent) 1px, transparent 1px),
          linear-gradient(90deg, color-mix(in srgb, ${t.onDark} 6%, transparent) 1px, transparent 1px);
          background-size: 44px 44px; }
        .in .in-photo { color: ${t.muted}; background:
          repeating-linear-gradient(-45deg, ${t.surface} 0 12px, color-mix(in srgb, ${t.surface} 70%, white) 12px 24px); }
        .in .in-photo-dark { color: color-mix(in srgb, ${t.onDark} 70%, transparent); background:
          repeating-linear-gradient(-45deg, color-mix(in srgb, ${t.onDark} 6%, ${t.dark}) 0 12px, ${t.dark} 12px 24px); }

        @keyframes in-up { from { opacity: 0; transform: translateY(105%); } to { opacity: 1; transform: none; } }
        @keyframes in-fade { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes in-beam { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
        @keyframes in-rod { from { transform: translateY(20px); } to { transform: translateY(-20px); } }
        @keyframes in-spin { to { transform: rotate(360deg); } }
        @keyframes in-ping { 0% { transform: scale(.6); opacity: .5; } 100% { transform: scale(2.2); opacity: 0; } }
        @keyframes in-dash { to { stroke-dashoffset: -36; } }
        @keyframes in-blink { 50% { opacity: .35; } }
        @keyframes in-marquee { to { transform: translateX(-50%); } }

        .in .in-line { display: block; animation: in-up 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .in .in-in { animation: in-fade 1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d-delay, 0s); }
        .in .in-beam { transform-box: view-box; transform-origin: 262px 151px; animation: in-beam 2.2s ease-in-out infinite alternate; }
        .in .in-rod { animation: in-rod 2.2s ease-in-out infinite alternate; }
        .in .in-crank { transform-box: view-box; transform-origin: 400px 270px; animation: in-spin 4.4s linear infinite; }
        .in .in-glow { animation: in-blink 3s ease-in-out infinite; }
        .in .in-ping { animation: in-ping 2.4s ease-out infinite; }
        .in .in-dash { animation: in-dash 1.2s linear infinite; }
        .in .in-live { animation: in-blink 1.6s ease-in-out infinite; }
        @keyframes in-plume { 0%, 15% { transform: scale(1); } 85%, 100% { transform: scale(.32); } }
        @keyframes in-plume-ok { 0%, 30% { opacity: 0; } 85%, 100% { opacity: 1; } }
        .in .in-plume-ok { animation: in-plume-ok 7s ease-in-out infinite alternate; }
        @keyframes in-drop { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-235px); opacity: 0; } }
        @keyframes in-grow { 0%, 60% { transform: scale(0); } 85%, 100% { transform: scale(1); } }
        .in .in-plume { animation: in-plume 7s ease-in-out infinite alternate; }
        .in .in-drop { animation: in-drop 2.4s linear infinite; }
        .in .in-sprout { animation: in-grow 7s ease-in-out infinite alternate; }
        .in .in-radar { animation: in-spin 6s linear infinite; }
        @keyframes in-fill { 0%, 10% { transform: translateY(40px); } 90%, 100% { transform: translateY(-14px); } }
        @keyframes in-drain { 0%, 10% { transform: translateY(0); } 90%, 100% { transform: translateY(22px); } }
        @keyframes in-wave { to { transform: translateX(-40px); } }
        @keyframes in-needle { 0%, 10% { transform: rotate(-60deg); } 90%, 100% { transform: rotate(50deg); } }
        .in .in-fill { animation: in-fill 7s ease-in-out infinite alternate; }
        .in .in-drain { animation: in-drain 7s ease-in-out infinite alternate; }
        .in .in-wave { animation: in-wave 1.4s linear infinite; }
        .in .in-needle { transform-box: view-box; transform-origin: 404px 232px; animation: in-needle 7s ease-in-out infinite alternate; }
        .in .in-marquee { display: flex; width: max-content; animation: in-marquee 45s linear infinite; }

        .js .in .d-reveal { opacity: 0; transform: translateY(28px); transition: opacity 1s cubic-bezier(.22,1,.36,1), transform 1s cubic-bezier(.22,1,.36,1); transition-delay: var(--d-delay, 0s); }
        .js .in .d-reveal.is-in { opacity: 1; transform: none; }

        /* Tarjetas de servicio: la franja amarilla sube y la tarjeta se oscurece */
        .in .in-card { position: relative; isolation: isolate; transition: color .45s ease; }
        .in .in-card::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--d-dark);
          transform: scaleY(0); transform-origin: bottom; transition: transform .55s cubic-bezier(.77,0,.18,1); }
        .in .in-card::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 4px; background: var(--d-accent);
          transform: scaleX(.12); transform-origin: left; transition: transform .55s cubic-bezier(.77,0,.18,1); }
        .in .in-card:hover { color: var(--d-on-dark); }
        .in .in-card:hover::before { transform: scaleY(1); }
        .in .in-card:hover::after { transform: scaleX(1); }
        .in .in-card:hover .in-card-muted { color: color-mix(in srgb, var(--d-on-dark) 70%, transparent); }
        .in .in-card:hover .in-card-icon { color: var(--d-accent); }

        .in .in-fleet img, .in .in-fleet .in-photo { transition: transform 1s cubic-bezier(.22,1,.36,1); }
        .in .in-fleet:hover img, .in .in-fleet:hover .in-photo { transform: scale(1.04); }

        @media (prefers-reduced-motion: reduce) {
          .in *, .in *::before, .in *::after { animation: none !important; transition: none !important; }
          .js .in .d-reveal { opacity: 1; transform: none; }
        }
      `}</style>

      {/* Cartel de propuesta */}
      <div className="bg-[var(--d-accent)] text-[var(--d-on-accent)]">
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
      <header className="sticky top-0 z-30 border-b border-[var(--d-line-dark)] bg-[color-mix(in_srgb,var(--d-dark)_92%,transparent)] text-[var(--d-on-dark)] backdrop-blur-md">
        <nav className="d-wrap flex h-16 items-center justify-between gap-6">
          <a href="#inicio" aria-label={demo.brand}>
            <Brand />
          </a>
          <div className="hidden items-center gap-8 whitespace-nowrap text-[0.78rem] font-medium uppercase tracking-[0.16em] xl:flex">
            <a href="#servicios" className="hover:text-[var(--d-accent)]">Servicios</a>
            <a href="#flota" className="hover:text-[var(--d-accent)]">{nav.fleet}</a>
            <a href="#bases" className="hover:text-[var(--d-accent)]">{nav.bases}</a>
            <a href="#como-trabajamos" className="hover:text-[var(--d-accent)]">Cómo trabajamos</a>
          </div>
          <div className="flex items-center gap-5">
            <a href={tel(c.phones[0])} className="hidden items-center gap-2 whitespace-nowrap text-sm md:flex">
              {c.guard && <span className="in-live h-2 w-2 rounded-full bg-[#3ddc84]" aria-hidden />}
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] opacity-70">{c.guard ? "Guardia 24 h" : <Phone className="size-4" />}</span>
              <span className="font-semibold">{c.phones[0]}</span>
            </a>
            <a href="#cotizar" className="in-btn !px-4 !py-2.5 !text-[0.8rem]">
              Cotizar
            </a>
          </div>
        </nav>
      </header>

      <main id="inicio">
        {/* Hero: azul noche con grilla de plano y el bombeador cabeceando */}
        <section className="in-blueprint relative bg-[var(--d-dark)] text-[var(--d-on-dark)]">
          <div className="d-wrap grid items-end gap-12 pb-14 pt-14 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
            <div>
              <div className="in-in" style={delay(0.05)}>
                <Eyebrow light>{h.eyebrow}</Eyebrow>
              </div>
              <h1 className="in-display mt-7 text-[clamp(3rem,8.4vw,7.4rem)] leading-[0.88]">
                <span className="block overflow-hidden pb-1">
                  <span className="in-line" style={delay(0.15)}>{h.title[0]}</span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="in-line text-[var(--d-accent)]" style={delay(0.3)}>{h.title[1]}</span>
                </span>
              </h1>
              <p className="in-in mt-7 max-w-xl text-lg leading-relaxed text-[color-mix(in_srgb,var(--d-on-dark)_78%,transparent)]" style={delay(0.5)}>
                {h.intro}
              </p>
              <div className="in-in mt-9 flex flex-wrap gap-4" style={delay(0.65)}>
                <a href="#cotizar" className="in-btn">
                  Pedir cotización <ArrowRight className="size-4" />
                </a>
                {wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="in-ghost">
                    <MessageCircle className="size-4" /> {c.guard ? "Guardia por WhatsApp" : "Escribinos por WhatsApp"}
                  </a>
                ) : (
                  <a href={tel(c.phones[0])} className="in-ghost">
                    <Phone className="size-4" /> {c.phones[0]}
                  </a>
                )}
              </div>
            </div>
            <div className="in-in relative text-[var(--d-on-dark)]" style={delay(0.4)}>
              {h.art === "soil" ? <SoilArt /> : h.art === "tanker" ? <TankerArt /> : <Pumpjack />}
              {h.artCaption && (
                <p className="absolute right-0 top-2 hidden text-right sm:block text-[0.65rem] font-semibold uppercase leading-relaxed tracking-[0.22em] opacity-60">
                  {h.artCaption[0]}
                  <br />
                  {h.artCaption[1]}
                </p>
              )}
            </div>
          </div>

          {/* Cifras */}
          <div className="border-t border-[var(--d-line-dark)]">
            <div className="d-wrap grid divide-x divide-[var(--d-line-dark)]" style={{ gridTemplateColumns: `repeat(${h.stats.length}, minmax(0, 1fr))` }}>
              {h.stats.map((s, i) => (
                <div key={s.label} className="d-reveal px-3 py-7 first:pl-0 sm:px-8" style={delay(i * 0.1)}>
                  <p className="in-display text-[clamp(2.2rem,5vw,3.8rem)] leading-none text-[var(--d-accent)]">
                    {s.prefix}
                    {typeof s.value === "number" ? <span data-count={s.value}>{s.value}</span> : s.value}
                    {s.suffix}
                  </p>
                  <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] opacity-70 sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="in-hazard" aria-hidden />
        </section>

        {/* Cinta de servicios */}
        <div className="overflow-hidden border-b border-[var(--d-line)] bg-[var(--d-bg)] py-5" aria-hidden>
          <div className="in-marquee">
            {ticker.map((w, i) => (
              <span key={i} className="in-display flex items-center gap-8 pr-8 text-2xl text-[var(--d-ink)] md:text-3xl">
                {w}
                <span className="h-2.5 w-2.5 bg-[var(--d-accent)]" />
              </span>
            ))}
          </div>
        </div>

        {/* 01 Servicios */}
        <section id="servicios" className="scroll-mt-16 py-24 md:py-32">
          <div className="d-wrap">
            <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
              <div className="d-reveal">
                <Eyebrow>{demo.servicesTitle.eyebrow}</Eyebrow>
                <Title title={demo.servicesTitle.title} em={demo.servicesTitle.em} className="mt-6" />
              </div>
              <p className="d-reveal max-w-md text-lg leading-relaxed text-[var(--d-muted)]" style={delay(0.1)}>
                {demo.servicesTitle.note}
              </p>
            </div>

            <div className="mt-16 grid border-l border-t border-[var(--d-line)] sm:grid-cols-2 lg:grid-cols-4">
              {demo.services.map((s, i) => {
                const Icon = ICONS[s.icon]
                return (
                  <article key={s.id} className="in-card d-reveal flex flex-col border-b border-r border-[var(--d-line)] p-7 md:p-8" style={delay(i * 0.08)}>
                    <div className="flex items-start justify-between">
                      <Icon className="in-card-icon size-10 stroke-[1.4] transition-colors" />
                      <span className="in-display text-lg opacity-40">0{i + 1}</span>
                    </div>
                    <h3 className="in-display mt-10 text-3xl">{s.name}</h3>
                    <p className="in-card-muted mt-3 leading-relaxed text-[var(--d-muted)] transition-colors">{s.text}</p>
                    <ul className="mt-6 grid gap-2 border-t border-current/15 pt-5 text-[0.95rem]">
                      {s.items.map((it) => (
                        <li key={it} className="flex items-center gap-3">
                          <span className="h-1.5 w-1.5 shrink-0 bg-[var(--d-accent)]" aria-hidden />
                          {it}
                        </li>
                      ))}
                    </ul>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        {/* 02 Flota */}
        <section id="flota" className="scroll-mt-16 bg-[var(--d-surface)] py-24 md:py-32">
          <div className="d-wrap">
            <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-end">
              <div className="d-reveal">
                <Eyebrow>{demo.fleetTitle.eyebrow}</Eyebrow>
                <Title title={demo.fleetTitle.title} em={demo.fleetTitle.em} className="mt-6" />
              </div>
              <p className="d-reveal max-w-md text-lg leading-relaxed text-[var(--d-muted)]" style={delay(0.1)}>
                {demo.fleetTitle.note}
              </p>
            </div>
            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {demo.fleet.map((f, i) => (
                <article key={f.name} className="in-fleet d-reveal group bg-[var(--d-bg)]" style={delay((i % 3) * 0.08)}>
                  <div className="aspect-[4/3] overflow-hidden">
                    <Photo slot={f.photo} />
                  </div>
                  <div className="flex items-end justify-between gap-4 border-t-4 border-[var(--d-accent)] p-6">
                    <div>
                      <h3 className="in-display text-2xl">{f.name}</h3>
                      <p className="mt-1 text-[var(--d-muted)]">{f.text}</p>
                    </div>
                    <a href="#cotizar" aria-label={`Cotizar ${f.name}`} className="grid size-11 shrink-0 place-items-center bg-[var(--d-dark)] text-[var(--d-on-dark)] transition-colors group-hover:bg-[var(--d-accent)] group-hover:text-[var(--d-on-accent)]">
                      <ArrowUpRight className="size-5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 03 Bases: mapa del corredor */}
        <section id="bases" className="in-blueprint scroll-mt-16 bg-[var(--d-dark)] py-24 text-[var(--d-on-dark)] md:py-32">
          <div className="d-wrap grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <div className="d-reveal">
                <Eyebrow light>{demo.basesTitle.eyebrow}</Eyebrow>
                <Title title={demo.basesTitle.title} em={demo.basesTitle.em} light className="mt-6" />
                <p className="mt-6 max-w-md text-lg leading-relaxed opacity-75">{demo.basesTitle.note}</p>
              </div>
              <div className="mt-10 grid gap-4">
                {demo.bases.map((b, i) => (
                  <a
                    key={b.id}
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="d-reveal group flex items-center gap-5 border border-[var(--d-line-dark)] p-5 transition-colors hover:border-[var(--d-accent)]"
                    style={delay(0.1 + i * 0.1)}
                  >
                    <MapPin className="size-6 shrink-0 text-[var(--d-accent)]" />
                    <div className="flex-1">
                      <p className="in-display text-2xl">
                        {b.name}
                        {b.tag && <span className="ml-3 align-middle text-[0.65rem] font-semibold tracking-[0.2em] text-[var(--d-accent)]">{b.tag}</span>}
                      </p>
                      <p className="opacity-70">
                        {b.address} · {b.city}
                      </p>
                    </div>
                    <ArrowUpRight className="size-5 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </a>
                ))}
              </div>
              {c.hours && (
                <p className="d-reveal mt-8 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.18em]">
                  <span className="in-live h-2 w-2 rounded-full bg-[#3ddc84]" aria-hidden />
                  {c.hours}
                </p>
              )}
            </div>
            <div className="d-reveal" style={delay(0.15)}>
              {map.kind === "radar" ? <RadarMap center={map.center} points={map.points} regions={map.regions} coast={map.coast} /> : <RouteMap />}
            </div>
          </div>
        </section>

        {/* 04 Cómo trabajamos + clientes */}
        <section id="como-trabajamos" className="scroll-mt-16 py-24 md:py-32">
          <div className="d-wrap">
            <div className="d-reveal">
              <Eyebrow>{demo.process.eyebrow}</Eyebrow>
              <Title title={demo.process.title} em={demo.process.em} className="mt-6" />
            </div>
            <ol className="mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
              {demo.process.steps.map((s, i) => (
                <li key={s.title} className="d-reveal relative" style={delay(i * 0.12)}>
                  <div className="flex items-center gap-4">
                    <span className="in-display grid size-14 shrink-0 place-items-center bg-[var(--d-accent)] text-2xl text-[var(--d-on-accent)]">{i + 1}</span>
                    {i < demo.process.steps.length - 1 && <span className="hidden h-px flex-1 border-t-2 border-dashed border-[var(--d-line)] md:block" aria-hidden />}
                  </div>
                  <h3 className="in-display mt-6 text-3xl">{s.title}</h3>
                  <p className="mt-3 max-w-sm leading-relaxed text-[var(--d-muted)]">{s.text}</p>
                </li>
              ))}
            </ol>

            <div className="d-reveal mt-24 border-t border-[var(--d-line)] pt-10">
              <div className="grid gap-6 md:grid-cols-[1fr_2fr] md:items-center">
                <div>
                  <h3 className="in-display text-2xl">{demo.trust.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--d-muted)]">{demo.trust.text}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {demo.trust.slots.map((s, i) => (
                    <div key={i} className="in-photo grid h-20 place-items-center text-center text-[0.68rem] font-semibold uppercase tracking-[0.18em]">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 05 Cotización */}
        <section id="cotizar" className="scroll-mt-16 bg-[var(--d-dark)] text-[var(--d-on-dark)]">
          <div className="in-hazard" aria-hidden />
          <div className="d-wrap grid gap-14 py-24 md:py-32 lg:grid-cols-[1fr_1.5fr]">
            <div className="d-reveal">
              <Eyebrow light>{demo.quote.eyebrow}</Eyebrow>
              <Title title={demo.quote.title} em={demo.quote.em} light className="mt-6" />
              <p className="mt-6 max-w-sm text-lg leading-relaxed opacity-75">{demo.quote.note}</p>
              <div className={`mt-10 gap-4 text-[1.05rem] ${wa || c.email ? "grid" : "hidden"}`}>
                {c.phones.map((p) => (
                  <a key={p} href={tel(p)} className="flex items-center gap-3 hover:text-[var(--d-accent)]">
                    <Phone className="size-5 text-[var(--d-accent)]" /> {p}
                  </a>
                ))}
                {c.email && (
                  <a href={`mailto:${c.email}`} className="flex items-center gap-3 hover:text-[var(--d-accent)]">
                    <Mail className="size-5 text-[var(--d-accent)]" /> {c.email}
                  </a>
                )}
              </div>
            </div>
            <div className="d-reveal" style={delay(0.1)}>
              {wa || c.email ? (
                <QuoteForm services={demo.quote.services} whatsapp={c.whatsapp} email={c.email ?? ""} business={demo.brand} />
              ) : (
                <div className="grid gap-px border border-[var(--d-line-dark)] bg-[var(--d-line-dark)]">
                  {(c.callList ?? c.phones.map((p) => ({ label: "Teléfono", phone: p }))).map((x) => (
                    <a key={x.phone} href={tel(x.phone)} className="group flex items-center justify-between gap-6 bg-[var(--d-dark)] p-6 transition-colors hover:bg-[var(--d-accent)] hover:text-[var(--d-on-accent)] md:p-8">
                      <span>
                        <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.22em] opacity-70">{x.label}</span>
                        <span className="in-display mt-1 block text-3xl md:text-4xl">{x.phone}</span>
                      </span>
                      <span className="grid size-12 shrink-0 place-items-center bg-[var(--d-accent)] text-[var(--d-on-accent)] group-hover:bg-[var(--d-dark)] group-hover:text-[var(--d-on-dark)]">
                        <Phone className="size-5" />
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--d-line-dark)] bg-[var(--d-dark)] text-[var(--d-on-dark)]">
        <div className="d-wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs opacity-70">{demo.footer.line}</p>
            {c.facebook && (
              <a href={c.facebook} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm opacity-80 hover:text-[var(--d-accent)] hover:opacity-100">
                <Facebook className="size-4" /> Facebook
              </a>
            )}
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[var(--d-accent)]">Bases</p>
            {demo.bases.map((b) => (
              <p key={b.id} className="opacity-80">
                {b.address}, {b.city}
              </p>
            ))}
          </div>
          <div className="grid content-start gap-2 text-sm">
            <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[var(--d-accent)]">{c.hours ?? "Contacto"}</p>
            {c.phones.map((p) => (
              <a key={p} href={tel(p)} className="opacity-80 hover:opacity-100">
                {p}
              </a>
            ))}
            {c.email && (
              <a href={`mailto:${c.email}`} className="opacity-80 hover:opacity-100">
                {c.email}
              </a>
            )}
          </div>
        </div>
        <div className="border-t border-[var(--d-line-dark)]">
          <div className="d-wrap flex flex-wrap items-center justify-between gap-3 py-5 text-xs opacity-70">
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

      {/* Botón flotante: WhatsApp si tienen, si no, llamar */}
      <a
        href={wa ?? tel(c.phones[0])}
        {...(wa && { target: "_blank", rel: "noopener noreferrer" })}
        aria-label={wa ? "Escribir por WhatsApp" : `Llamar al ${c.phones[0]}`}
        className={`fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 text-sm font-semibold shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] transition-transform hover:-translate-y-0.5 ${wa ? "bg-[#25d366] text-[#06301a]" : "bg-[var(--d-accent)] text-[var(--d-on-accent)]"}`}
      >
        {wa ? <MessageCircle className="size-5" /> : <Phone className="size-5" />}
        <span className="hidden sm:inline">{c.guard ? "Guardia 24 h" : wa ? "WhatsApp" : "Llamar"}</span>
      </a>
    </div>
  )
}
