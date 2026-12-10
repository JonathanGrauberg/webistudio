import type { Demo } from "./types"
import { aestheticBeauty } from "./aesthetic-beauty"
import { mystique } from "./mystique"
import { santoianni } from "./santoianni"
import { ild } from "./ild"

// Para sumar una demo: crear su archivo de datos y agregarlo acá.
export const DEMOS: Demo[] = [aestheticBeauty, mystique, santoianni, ild]

export const getDemo = (slug: string) => DEMOS.find((d) => d.slug === slug)

export type { Demo, DemoClinic, DemoIndustrial, DemoFurniture } from "./types"
