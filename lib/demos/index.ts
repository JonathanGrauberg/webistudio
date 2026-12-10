import type { Demo } from "./types"
import { aestheticBeauty } from "./aesthetic-beauty"
import { mystique } from "./mystique"
import { santoianni } from "./santoianni"

// Para sumar una demo: crear su archivo de datos y agregarlo acá.
export const DEMOS: Demo[] = [aestheticBeauty, mystique, santoianni]

export const getDemo = (slug: string) => DEMOS.find((d) => d.slug === slug)

export type { Demo, DemoClinic, DemoIndustrial } from "./types"
