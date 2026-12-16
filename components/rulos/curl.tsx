"use client"

import { useEffect, useRef } from "react"

export type Strand = { x: number; len: number; r: number; p: number; w: number; ph: number }
type RGB = [number, number, number]

/* Cada mechón es una cinta que gira. La placa de video dibuja los pelos sobre la cinta, así que corre fluido en un celu. */
const VS = `#version 300 es
in vec2 p; in vec4 a; in vec4 b; uniform vec2 res; out vec4 va; out vec4 vb;
void main(){ va=a; vb=b; gl_Position=vec4(p.x/res.x*2.-1., 1.-p.y/res.y*2., 0., 1.); }`
// va: ancho -0.5..0.5, largo en px, coseno, seno   vb: avance 0..1, id, ancho en px, onda
const FS = `#version 300 es
precision highp float; in vec4 va; in vec4 vb; uniform vec3 dark; uniform vec3 light; out vec4 o;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float vn(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
void main(){
  float q=va.x, l=va.y, c=va.z, z=mix(va.w,1.,vb.w), u=vb.x, id=vb.y*17.3, w=vb.z;
  float k=q*w; // px a lo ancho de la cinta
  float flow=k + sin(l*.035+id)*1.6 + sin(l*.013+id*2.)*2.2;
  float fine=vn(flow*.85+id+200.), mid=vn(flow*.3+id*3.+90.), big=vn(flow*.11+id+40.);
  float strand=fine*.45+mid*.35+big*.2;
  float front=smoothstep(-.25,.35,z);
  float body=1.-pow(abs(q*2.),2.4)*.6;
  float spot=exp(-pow(c+.34+(mid-.5)*.22,2.)/.16) + .28*exp(-pow(c-.62,2.)/.05);
  float lit=(.1+spot*(.3+strand*1.05))*body*mix(.3,1.,front);
  vec3 col=mix(dark,light,clamp(lit,0.,1.15));
  col+=light*pow(max(0.,spot*fine*body*front),5.)*.5;
  col*=mix(.8,1.,front)*(.78+.3*strand);
  float edge=(.5-abs(q))*w;
  float cut=edge - vn(l*.06+id+(q>0.?50.:0.))*w*.07;
  float al=smoothstep(0.,1.3,cut);
  float fray=smoothstep(.86,1.,u);
  al*=mix(1.,smoothstep(fray-.12,fray+.12,fine*.6+mid*.4+.12),step(.001,fray));
  o=vec4(clamp(col,0.,1.)*al, al);
}`
const SEG = 22
const STRIDE = 10
const rnd = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1

function engine(cv: HTMLCanvasElement, dark: RGB, light: RGB) {
  const g = cv.getContext("webgl2", { premultipliedAlpha: true, antialias: true })
  if (!g) return null
  const pr = g.createProgram()!
  for (const [t, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
    const sh = g.createShader(t)!
    g.shaderSource(sh, src)
    g.compileShader(sh)
    g.attachShader(pr, sh)
  }
  g.linkProgram(pr)
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null
  g.useProgram(pr)
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
  let off = 0
  for (const [n, size] of [["p", 2], ["a", 4], ["b", 4]] as const) {
    const at = g.getAttribLocation(pr, n)
    g.enableVertexAttribArray(at)
    g.vertexAttribPointer(at, size, g.FLOAT, false, STRIDE * 4, off * 4)
    off += size
  }
  g.enable(g.BLEND)
  g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
  g.uniform3fv(g.getUniformLocation(pr, "dark"), dark.map((v) => v / 255))
  g.uniform3fv(g.getUniformLocation(pr, "light"), light.map((v) => v / 255))
  const res = g.getUniformLocation(pr, "res")
  let V = new Float32Array(60000)
  let n = 0
  const E = new Float32Array(STRIDE * 2 * 4000)

  /** Una cinta: wide es cuánto ocupa del ancho del mechón, grow cuánto se abre hacia afuera. */
  const ribbon = (s: Strand, X: number, top: number, st: number, sway: number, id: number, wide: number, grow: number, shift: number) => {
    const turns = s.len / s.p
    const N = Math.min(3900, Math.ceil(turns * SEG))
    // Las ondas abiertas no giran sobre sí mismas: son cintas casi verticales
    const open = Math.max(0, Math.min(1, (s.p / s.w - 66) / 50))
    const band = Math.min(s.p * 0.78, 42 * s.w) * (1 - open)
    const side = 30 * open * s.w
    const R = s.r * (1.12 - st * 0.12) * grow
    const flat = Math.min(1, open * 2.4)
    for (let i = 0; i <= N; i++) {
      const u = i / N
      const a = u * turns * Math.PI * 2 + s.ph + shift
      const z = Math.sin(a)
      const c = Math.cos(a)
      const tip = u > 0.78 ? 1 - ((u - 0.78) / 0.22) ** 2 * 0.86 : 1
      const r = R * Math.min(1, 0.3 + u * 2.4) * (0.45 + tip * 0.55)
      // El ancho de la onda va perpendicular a la curva, para que no se afine en las diagonales
      const tx = (-z * r * Math.PI * 2) / s.p
      const hy = Math.hypot(tx, st)
      const bw = band * (0.42 + 0.58 * Math.abs(z))
      const px = wide < 0.2 ? 1.6 : Math.max(2, Math.hypot(side, bw) * tip)
      for (let e = 0; e < 2; e++) {
        const q = e - 0.5
        const k = q * tip * wide
        const thin = wide < 0.2 ? (q * 1.6) / Math.max(1, Math.hypot(side, bw) * tip * wide) : 0
        const f = wide < 0.2 ? thin * Math.hypot(side, bw) * tip * wide : 0
        const j = (i * 2 + e) * STRIDE
        E[j] = X + c * r + (wide < 0.2 ? f * 0.3 : (k * side * st) / hy) + sway * u * u
        E[j + 1] = top + u * s.len * st + z * r * 0.3 * (1 - open) + (wide < 0.2 ? f : (-k * side * tx) / hy + k * bw)
        E[j + 2] = q
        E[j + 3] = u * s.len
        E[j + 4] = c
        E[j + 5] = z
        E[j + 6] = u
        E[j + 7] = id
        E[j + 8] = px
        E[j + 9] = flat
      }
    }
    if ((n + N * 6) * STRIDE > V.length) {
      const B = new Float32Array(Math.max(V.length * 2, (n + N * 6) * STRIDE))
      B.set(V)
      V = B
    }
    // Primero las vueltas de atrás, después las de adelante
    for (const front of [false, true])
      for (let i = 0; i < N; i++) {
        if (E[i * 2 * STRIDE + 5] + E[(i + 1) * 2 * STRIDE + 5] > 0 !== front) continue
        for (const m of [0, 1, 2, 1, 3, 2]) {
          const j = (i * 2 + m) * STRIDE
          for (let k = 0; k < STRIDE; k++) V[n * STRIDE + k] = E[j + k]
          n++
        }
      }
  }
  return {
    size: (w: number, h: number) => {
      g.viewport(0, 0, cv.width, cv.height)
      g.uniform2f(res, w, h)
    },
    start: () => { n = 0 },
    lock: (s: Strand, X: number, top: number, st: number, sway: number, id: number) => {
      ribbon(s, X, top, st, sway, id, 0.1, 1.17, 0.3 + rnd(id))
      ribbon(s, X, top, st, sway, id, 1, 1, 0)
      ribbon(s, X, top, st, sway, id + 0.5, 0.1, 1.09, -0.5)
    },
    flush: () => {
      g.clearColor(0, 0, 0, 0)
      g.clear(g.COLOR_BUFFER_BIT)
      g.bufferData(g.ARRAY_BUFFER, V.subarray(0, n * STRIDE), g.DYNAMIC_DRAW)
      g.drawArrays(g.TRIANGLES, 0, n)
    },
  }
}

/** Mechones que cuelgan y rebotan como resortes al entrar, al deslizar o al pasarles la mano. */
export function Curls({ make, dark = [20, 12, 16], light = [255, 120, 190], className, label }: { make: (w: number, h: number) => Strand[]; dark?: RGB; light?: RGB; className?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const mk = useRef(make)
  mk.current = make
  useEffect(() => {
    const cv = ref.current!
    const g = engine(cv, dark, light)
    if (!g) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, H = 0, raf = 0, on = false, t0 = 0
    let S: Strand[] = []
    let spring: { s: number; v: number; x: number; vx: number }[] = []
    const size = () => {
      const b = cv.getBoundingClientRect()
      const k = Math.min(devicePixelRatio || 1, 2)
      W = b.width
      H = b.height
      cv.width = W * k
      cv.height = H * k
      g.size(W, H)
      S = mk.current(W, H)
      if (still) paint(0)
    }
    let last = 0
    const paint = (t: number) => {
      // El rebote avanza por tiempo, no por cuadro: se ve igual en un celu lento
      const steps = Math.max(1, Math.min(5, Math.round((t - last) / 16.7)))
      last = t
      g.start()
      const want = mk.current(W, H)
      // Los impares van detrás, así los mechones se montan unos sobre otros
      const order = S.map((_, i) => i).sort((a, b) => (b % 2) - (a % 2))
      order.forEach((i) => {
        const s = S[i]
        const w = want[i]
        if (w) for (const k of ["x", "len", "r", "p", "w", "ph"] as const) s[k] += (w[k] - s[k]) * (still ? 1 : 1 - 0.8 ** steps)
        const q = (spring[i] ??= { s: still ? 1 : 0.12, v: 0, x: 0, vx: 0 })
        for (let n = still ? steps : 0; n < steps; n++) {
          q.v = (q.v + (1 - q.s) * 0.05) * 0.91
          q.s += q.v
          q.vx = (q.vx - q.x * 0.03) * 0.94
          q.x += q.vx
        }
        g.lock(s, s.x * W, -12, q.s, q.x + (still ? 0 : Math.sin(t / 1300 + i * 1.7) * 5), i)
      })
      g.flush()
    }
    const loop = (t: number) => {
      if (!on) return
      raf = requestAnimationFrame(loop)
      if (t - t0 < 15) return
      t0 = t
      paint(t)
    }
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !still
      cancelAnimationFrame(raf)
      if (on) raf = requestAnimationFrame(loop)
    })
    io.observe(cv)
    let sy = scrollY
    const scroll = () => {
      const d = Math.max(-60, Math.min(60, scrollY - sy))
      sy = scrollY
      spring.forEach((q) => (q.v += d * 0.0007))
    }
    let px = 0
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect()
      const x = e.clientX - b.left
      const y = e.clientY - b.top
      const dx = Math.max(-40, Math.min(40, x - px))
      px = x
      if (y < 0 || y > b.height) return
      S.forEach((s, i) => {
        const f = Math.max(0, 1 - Math.abs(x - s.x * W) / 110)
        if (!f || !spring[i]) return
        spring[i].vx += dx * 0.07 * f
        spring[i].v += 0.006 * f
      })
    }
    addEventListener("scroll", scroll, { passive: true })
    addEventListener("pointermove", move, { passive: true })
    return () => {
      on = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      removeEventListener("scroll", scroll)
      removeEventListener("pointermove", move)
    }
    // Los colores no cambian en vida del componente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <canvas ref={ref} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
}

/** Una cortina de mechones parejos en ancho pero distintos en largo y forma. */
export const fringe = (count: (w: number) => number, long: number, from = 0, curve = 0) => (w: number, h: number): Strand[] => {
  const n = count(w)
  return Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0.5 : i / (n - 1)
    const j = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
    const k = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1
    const edge = Math.abs(u - 0.5) * 2
    return { x: from + u * (1 - from), len: h * long * (0.72 + j * 0.28) * (1 - curve + curve * edge * edge), r: 17 + k * 13, p: 38 + j * 28, w: 1, ph: i * 2.4 + k * 2 }
  })
}

/** El sello del club: un rulito. */
const COIL = Array.from({ length: 61 }, (_, i) => {
  const a = (i / 60) * Math.PI * 6.6
  return `${i ? "L" : "M"}${(20 + Math.cos(a) * 9).toFixed(1)} ${(5 + (i / 60) * 31 + Math.sin(a) * 3.4).toFixed(1)}`
}).join("")
export const Coil = () => <svg viewBox="0 0 40 42" aria-hidden><path d={COIL} fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" /></svg>
