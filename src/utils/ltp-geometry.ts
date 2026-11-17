import type { LTPTyngdepunktInput } from '../types/ltp-tyngdepunkt'

/**
 * Posisjoner langs kjøretøyet i cm. x = 0 er (første) foraksel, og x øker bakover.
 */
export interface VehicleGeometry {
  frontAxles: number[]
  rearAxles: number[]
  /** Midtpunktet av forakslingen */
  frontPoint: number
  /** Midtpunktet av bakakslingen (boggi midtpunkt) */
  rearPoint: number
  /** Avstand mellom midtpunktene – den akselavstanden LTP-formelen bruker */
  effektivAkselavstand: number
  /** Lasterommet, eller null når lengde eller overheng ikke er fylt inn */
  lasterom: { start: number; end: number } | null
}

export function computeVehicleGeometry(input: LTPTyngdepunktInput): VehicleGeometry {
  const harDobbelForaksel = input.antallAksler === '4-aksler' && input.forakselAvstand > 0
  const harBoggi = input.antallAksler !== '2-aksler' && input.boggiAvstand > 0

  const frontAxles = harDobbelForaksel ? [0, input.forakselAvstand] : [0]
  const rearAxles = harBoggi
    ? [input.akselavstand, input.akselavstand + input.boggiAvstand]
    : [input.akselavstand]

  const frontPoint = harDobbelForaksel ? input.forakselAvstand / 2 : 0
  const rearPoint = input.akselavstand + (harBoggi ? input.boggiAvstand / 2 : 0)

  const lasterom =
    input.lasteromLengde > 0 && input.overhengBak > 0
      ? { start: rearPoint + input.overhengBak - input.lasteromLengde, end: rearPoint + input.overhengBak }
      : null

  return {
    frontAxles,
    rearAxles,
    frontPoint,
    rearPoint,
    effektivAkselavstand: rearPoint - frontPoint,
    lasterom,
  }
}

/** Hvordan en last fordeler seg på foraksling og bakaksling, som på en vektstang. */
export function axleLoadsAt(lastvekt: number, cmForanBakaksel: number, akselavstand: number) {
  const foran = (lastvekt * cmForanBakaksel) / akselavstand
  return { foran, bak: lastvekt - foran }
}

/**
 * Området (cm foran bakaksel) der lastens tyngdepunkt kan ligge uten at noen
 * aksling overbelastes. Null når lasten er for tung til å få plass noe sted.
 * Med full nyttelast krymper området til ett punkt: LTP.
 */
export function okZone(
  lastvekt: number,
  akselavstand: number,
  nyttelastForan: number,
  nyttelastBak: number
): { fra: number; til: number } | null {
  if (lastvekt <= 0) return { fra: 0, til: akselavstand }
  // Bak: lastvekt − foran ≤ nyttelastBak  →  d ≥ L × (1 − nyttelastBak / lastvekt)
  const fra = Math.max(0, akselavstand * (1 - nyttelastBak / lastvekt))
  // Foran: lastvekt × d / L ≤ nyttelastForan  →  d ≤ L × nyttelastForan / lastvekt
  const til = (akselavstand * nyttelastForan) / lastvekt
  return fra <= til + 1e-9 ? { fra, til } : null
}
