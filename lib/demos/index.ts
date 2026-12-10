import type { Demo } from "./types"
import { aestheticBeauty } from "./aesthetic-beauty"
import { mystique } from "./mystique"
import { santoianni } from "./santoianni"
import { ild } from "./ild"
import { mehsa } from "./mehsa"

// Para sumar una demo: crear su archivo de datos y agregarlo acá.
export const DEMOS: Demo[] = [aestheticBeauty, mystique, santoianni, ild, mehsa]

export const getDemo = (slug: string) => DEMOS.find((d) => d.slug === slug)

export type { Demo, DemoClinic, DemoIndustrial, DemoFurniture } from "./types"
