import type { ReactNode } from "react"

const P: Record<string, ReactNode> = {
  chart: <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />,
  club: <path d="M12 3 4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6l-8-3Z" />,
  check: (
    <>
      <path d="M9 4h6l1 2h3v15H5V6h3l1-2Z" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  cash: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  book: <path d="M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0V5.5ZM12 5.5V19" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5M16 5.2a3 3 0 0 1 0 5.6M18 14.4c1.8.6 3 2.2 3.4 4.6" />
    </>
  ),
  home: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  out: <path d="M10 4H5v16h5m4-4 4-4-4-4m4 4H9" />,
  gear: <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8 3.5-2-.6a6 6 0 0 0-.6-1.4l1-1.9-1.7-1.7-1.9 1a6 6 0 0 0-1.4-.6L12.8 4h-2.4l-.6 2a6 6 0 0 0-1.4.6l-1.9-1-1.7 1.7 1 1.9a6 6 0 0 0-.6 1.4l-2 .6v2.4l2 .6c.1.5.3 1 .6 1.4l-1 1.9 1.7 1.7 1.9-1c.4.3.9.5 1.4.6l.6 2h2.4l.6-2c.5-.1 1-.3 1.4-.6l1.9 1 1.7-1.7-1-1.9c.3-.4.5-.9.6-1.4l2-.6V12Z" />,
}

export function Ico({ n, size = 20 }: { n: keyof typeof P | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {P[n]}
    </svg>
  )
}
