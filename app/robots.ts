import type { MetadataRoute } from "next"
import { SITE } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    // /demo/ son propuestas para prospectos: no son sus sitios oficiales
    rules: { userAgent: "*", allow: "/", disallow: ["/demo/", "/demo-static/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  }
}
