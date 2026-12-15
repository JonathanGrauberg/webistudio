import type { Metadata } from "next"
import { Big_Shoulders, Damion, Instrument_Sans } from "next/font/google"
import { PuntoApp } from "@/components/punto/app"
import "./punto.css"

const display = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800"], variable: "--ps-display", display: "swap" })
const body = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ps-body", display: "swap" })
const script = Damion({ subsets: ["latin"], weight: "400", variable: "--ps-script", display: "swap" })

const TITLE = "Punto Stylo · Barbería en Paraná (demo)"
const DESC = "Reservá tu turno, mirá tu tarjeta de cortes y conocé los tres locales de Punto Stylo."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
  openGraph: { title: TITLE, description: DESC, locale: "es_AR", type: "website", url: "/demo/punto-stylo", images: [{ url: "/demo/punto-stylo/og.jpg", width: 1200, height: 630, alt: TITLE }] },
}

export default function PuntoPage() {
  return (
    <div className={`${display.variable} ${body.variable} ${script.variable}`}>
      <PuntoApp />
    </div>
  )
}
