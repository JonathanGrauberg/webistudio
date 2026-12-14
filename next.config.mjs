/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Demos armadas como HTML autocontenido (fuera de la plantilla de /demo/[slug]).
  async rewrites() {
    return [{ source: "/demo/arkos", destination: "/demo-static/arkos/index.html" }]
  },
  async headers() {
    return [
      {
        source: "/demo-static/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/demo/arkos",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ]
  },
}

export default nextConfig
