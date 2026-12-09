import type { DemoClinic } from "./types"
import { aestheticBeauty } from "./aesthetic-beauty"
import { mystique } from "./mystique"

// Para sumar una demo: crear su archivo de datos y agregarlo acá.
export const DEMOS: DemoClinic[] = [aestheticBeauty, mystique]

export const getDemo = (slug: string) => DEMOS.find((d) => d.slug === slug)

export type { DemoClinic } from "./types"
