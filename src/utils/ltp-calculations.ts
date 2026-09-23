import type { LastebilInput, SemitrailerInput, VogntogInput, WeightClass, LTPResult } from '../types/ltp'
import { WEIGHT_CLASS_LIMITS, AXLE_COUNT_LIMITS } from '../data/ltp-constants'

interface Limit {
  value: number
  label: string
}

/** Velger den laveste grensen. Grenser som ikke er fylt inn (0) ignoreres. */
function lowestLimit(limits: Limit[]): Limit {
  return limits
    .filter((l) => l.value > 0)
    .reduce((min, l) => (l.value < min.value ? l : min))
}

function buildResult(
  egenvekt: number,
  last: number,
  limit: Limit,
  warnings: string[],
  extraLegal = true
): LTPResult {
  const totalVekt = egenvekt + last
  const maxTillattVekt = limit.value

  if (last > 0 && totalVekt > maxTillattVekt * 0.95 && totalVekt <= maxTillattVekt) {
    warnings.push('Nær maksimal tillatt totalvekt')
  }

  return {
    totalVekt,
    maxTillattVekt,
    maksNyttelast: Math.max(0, maxTillattVekt - egenvekt),
    ledigKapasitet: Math.max(0, maxTillattVekt - totalVekt),
    isLegal: totalVekt <= maxTillattVekt && extraLegal,
    limitingFactor: limit.label,
    warnings,
  }
}

export function calculateLastebilC(input: LastebilInput, weightClass: WeightClass): LTPResult {
  const axleLimits = AXLE_COUNT_LIMITS[weightClass]
  const maxFromBK = axleLimits[input.antallAksler] ?? axleLimits[2]

  const limit = lowestLimit([
    { value: input.tillattTotalvekt, label: `Begrenset av vognkortets tillatte totalvekt (${input.tillattTotalvekt} kg)` },
    { value: maxFromBK, label: `Begrenset av bruksklasse ${weightClass} for ${input.antallAksler}-akslet kjøretøy (${maxFromBK} kg)` },
  ])

  return buildResult(input.egenvekt, input.nyttelast, limit, [])
}

export function calculateSemitrailer(input: SemitrailerInput, weightClass: WeightClass): LTPResult {
  const maxFromBK = WEIGHT_CLASS_LIMITS[weightClass].maxTotalSemitrailer
  const maxFromSemitrailer = input.tillattTotalvektSemitrailer > 0
    ? input.trekkbilEgenvekt + input.tillattTotalvektSemitrailer
    : 0

  const limit = lowestLimit([
    { value: input.tillattTotalvektKombinasjon, label: `Begrenset av vognkortets tillatte totalvekt for kombinasjonen (${input.tillattTotalvektKombinasjon} kg)` },
    { value: maxFromBK, label: `Begrenset av bruksklasse ${weightClass} for semitrailer (${maxFromBK} kg)` },
    { value: maxFromSemitrailer, label: `Begrenset av semitrailerens tillatte totalvekt: ${input.trekkbilEgenvekt} kg (egenvekt trekkbil) + ${input.tillattTotalvektSemitrailer} kg = ${maxFromSemitrailer} kg` },
  ])

  const warnings: string[] = []
  let koplingOk = true

  // Koplingstrykket kan bare kontrolleres når begge verdiene er fylt inn
  if (input.koplingstrykk > 0 && input.tillattTotalvektTrekkbil > 0) {
    const trekkbilTotal = input.trekkbilEgenvekt + input.koplingstrykk
    koplingOk = trekkbilTotal <= input.tillattTotalvektTrekkbil
    if (!koplingOk) {
      warnings.push(`Trekkbilens totalvekt med koplingstrykk (${trekkbilTotal} kg) overskrider tillatt totalvekt (${input.tillattTotalvektTrekkbil} kg)`)
    }
  }

  return buildResult(input.trekkbilEgenvekt + input.semitrailerEgenvekt, input.last, limit, warnings, koplingOk)
}

/**
 * Påkrevd D-verdi (kN) for en kopling: D = g × (T × R) / (T + R),
 * der T og R er tillatt totalvekt for bil og tilhenger i tonn.
 */
export function requiredDVerdi(tillattTotalvektBil: number, tillattTotalvektTilhenger: number): number {
  const T = tillattTotalvektBil / 1000
  const R = tillattTotalvektTilhenger / 1000
  return (9.81 * T * R) / (T + R)
}

export function calculateVogntog(input: VogntogInput, weightClass: WeightClass): LTPResult {
  const maxFromBK = WEIGHT_CLASS_LIMITS[weightClass].maxTotalVogntog
  const maxFromUnits = input.lastebilTillattTotalvekt + input.tilhengerTillattTotalvekt

  const limit = lowestLimit([
    { value: input.tillattVogntogvekt, label: `Begrenset av vognkortets tillatte vogntogvekt (${input.tillattVogntogvekt} kg)` },
    { value: maxFromBK, label: `Begrenset av bruksklasse ${weightClass} for vogntog (${maxFromBK} kg)` },
    { value: maxFromUnits, label: `Begrenset av tillatt totalvekt for bil og tilhenger til sammen (${maxFromUnits} kg)` },
  ])

  const warnings: string[] = []
  let dVerdiOk = true

  if (input.dVerdi > 0) {
    const required = requiredDVerdi(input.lastebilTillattTotalvekt, input.tilhengerTillattTotalvekt)
    dVerdiOk = input.dVerdi >= required
    if (!dVerdiOk) {
      warnings.push(`D-verdien (${input.dVerdi} kN) er for lav. Påkrevd minst ${required.toFixed(1)} kN for denne kombinasjonen.`)
    }
  } else {
    warnings.push('D-verdi er ikke fylt inn, så koplingen er ikke kontrollert.')
  }

  if (input.last > 0) {
    const maxLastBil = Math.max(0, input.lastebilTillattTotalvekt - input.lastebilEgenvekt)
    const maxLastTilhenger = Math.max(0, input.tilhengerTillattTotalvekt - input.tilhengerEgenvekt)
    warnings.push(`Fordel lasten slik at bilen har maks ${maxLastBil} kg og tilhengeren maks ${maxLastTilhenger} kg last.`)
  }

  return buildResult(input.lastebilEgenvekt + input.tilhengerEgenvekt, input.last, limit, warnings, dVerdiOk)
}
