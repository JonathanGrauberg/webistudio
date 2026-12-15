import type { Metadata } from "next"
import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google"
import { DeportivoApp } from "@/components/deportivo/app"
import "./deportivo.css"

const display = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--dep-display", display: "swap" })
const body = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--dep-body", display: "swap" })

const TITLE = "Oxymoron Deportivo · Gestión de entidades deportivas (demo)"
const DESC = "Demo del sistema de gestión para clubes y entidades deportivas: relevamiento, cobranza, capacitación y proyectos."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
  icons: { icon: "/demo/deportivo-oxymoron/isotipo-negro.png" },
  openGraph: { title: TITLE, description: DESC, locale: "es_AR", type: "website", url: "/demo/deportivo-oxymoron" },
}

export default function DeportivoPage() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <DeportivoApp />
    </div>
  )
}
