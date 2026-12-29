import type { Metadata } from "next"
import { Barlow } from "next/font/google"
import { ArkosApp } from "@/components/arkos/app"
import "./arkos.css"

/* El manual de marca usa solo Barlow: títulos y textos. */
const display = Barlow({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--ark-display",
  display: "swap",
})
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ark-body", display: "swap" })

const TITLE = "Arkos FC · Torneo Grandeza (demo)"
const DESC = "Web del Torneo Grandeza y sistema del club Arkos FC: posiciones, partidos, llaves, cuotas y asistencia."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
  icons: { icon: "/demo/arkos/logo.webp" },
  openGraph: { title: TITLE, description: DESC, locale: "es_AR", type: "website", url: "/demo/arkos" },
}

export default function ArkosPage() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <ArkosApp />
    </div>
  )
}
