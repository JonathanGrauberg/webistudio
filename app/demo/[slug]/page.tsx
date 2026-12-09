import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DEMOS, getDemo } from "@/lib/demos"
import { ClinicTemplate } from "@/components/demo/clinic-template"

export const dynamicParams = false

export function generateStaticParams() {
  return DEMOS.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const demo = getDemo((await params).slug)
  if (!demo) return {}
  return {
    // absolute: sin el "| Webi." del layout, para que se vea como su sitio
    title: { absolute: demo.metaTitle },
    description: demo.metaDescription,
    // Es una propuesta, no su sitio oficial: que no aparezca en buscadores
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    alternates: { canonical: null },
    openGraph: { title: demo.metaTitle, description: demo.metaDescription, locale: "es_MX", type: "website" },
  }
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const demo = getDemo((await params).slug)
  if (!demo) notFound()
  return <ClinicTemplate demo={demo} />
}
