import type { Metadata } from "next"
import { Asap, Asap_Condensed, Nothing_You_Could_Do } from "next/font/google"
import { RulosApp } from "@/components/rulos/app"
import "./rulos.css"

const display = Asap_Condensed({ subsets: ["latin"], weight: ["700", "800"], variable: "--rc-display", display: "swap" })
const body = Asap({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--rc-body", display: "swap" })
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--rc-hand", display: "swap" })

const TITLE = "Rulos con Estilo by Anto Retamar (demo)"
const DESC = "Reservá tu turno, descubrí tu tipo de rulo y mirá tu Club de Rulos. En Paraná."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
  openGraph: { title: TITLE, description: DESC, locale: "es_AR", type: "website", url: "/demo/rulos-con-estilo", images: [{ url: "/demo/rulos-con-estilo/og.jpg", width: 1200, height: 630, alt: TITLE }] },
}

export default function RulosPage() {
  return <div className={`${display.variable} ${body.variable} ${hand.variable}`}><RulosApp /></div>
}
