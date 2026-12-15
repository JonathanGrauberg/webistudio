// qrcode-generator 2.0.4 (MIT, Kazuhiko Arase). Solo lo que usamos.
export function qrcode(type: number, level: "L" | "M" | "Q" | "H"): {
  addData(data: string): void
  make(): void
  getModuleCount(): number
  isDark(row: number, col: number): boolean
}
