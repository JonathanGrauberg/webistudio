import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DEMOS, getDemo } from "@/lib/demos"
import { ClinicTemplate } from "@/components/demo/clinic-template"
import { MinimalTemplate } from "@/components/demo/minimal-template"
import { IndustrialTemplate } from "@/components/demo/industrial-template"
import { AtelierTemplate } from "@/components/demo/atelier-template"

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
    // Vista previa al pegar el link en WhatsApp/Instagram: su foto, no la de Webi
    openGraph: {
      title: demo.metaTitle,
      description: demo.metaDescription,
      locale: demo.variant === "industrial" || demo.variant === "atelier" ? "es_AR" : "es_MX",
      type: "website",
      url: `/demo/${demo.slug}`,
      ...(demo.ogImage && { images: [{ url: demo.ogImage, width: 1200, height: 630, alt: demo.metaTitle }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: demo.metaTitle,
      description: demo.metaDescription,
      ...(demo.ogImage && { images: [demo.ogImage] }),
    },
  }
}

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const demo = getDemo((await params).slug)
  if (!demo) notFound()
  // Cada negocio con su propia estética
  if (demo.variant === "atelier") return <AtelierTemplate demo={demo} />
  if (demo.variant === "industrial") return <IndustrialTemplate demo={demo} />
  return demo.variant === "minimal" ? <MinimalTemplate demo={demo} /> : <ClinicTemplate demo={demo} />
}
