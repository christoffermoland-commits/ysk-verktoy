import { describe, it, expect } from 'vitest'
import { calculateLTPTyngdepunkt } from './ltp-tyngdepunkt-calculations'
import type { LTPTyngdepunktInput } from '../types/ltp-tyngdepunkt'

const base: LTPTyngdepunktInput = {
  vehicleType: 'lastebil',
  egenvektForan: 5200,
  egenvektBak: 3800,
  tillattAksellastForan: 7500,
  tillattAksellastBak: 11500,
  akselavstand: 480,
  forakselAvstand: 0,
  antallAksler: '2-aksler',
  boggiAvstand: 0,
  lasteromLengde: 620,
  overhengBak: 150,
}

describe('calculateLTPTyngdepunkt', () => {
  it('beregner LTP for 2-akslet lastebil med førervekt', () => {
    const r = calculateLTPTyngdepunkt(base)
    expect(r.nyttelastForan).toBe(2225) // 7500 − (5200 + 75)
    expect(r.nyttelastBak).toBe(7700)
    expect(r.totalNyttelast).toBe(9925)
    expect(r.ltp).toBeCloseTo((2225 * 480) / 9925, 1)
    expect(r.ltpFraLasteromBakkant).toBe(Math.round(150 + (2225 * 480) / 9925))
    expect(r.advarsler).toEqual([])
  })

  it('måler til boggiens midtpunkt for 3 aksler', () => {
    const r = calculateLTPTyngdepunkt({ ...base, antallAksler: '3-aksler', boggiAvstand: 131 })
    expect(r.ltp).toBeCloseTo((2225 * (480 + 65.5)) / 9925, 1)
  })

  it('måler fra forakslenes midtpunkt for 4 aksler', () => {
    const r = calculateLTPTyngdepunkt({
      ...base,
      antallAksler: '4-aksler',
      egenvektForan: 9000,
      egenvektBak: 6000,
      tillattAksellastForan: 16000,
      tillattAksellastBak: 19000,
      forakselAvstand: 190,
      boggiAvstand: 135,
    })
    const effektivAkselavstand = 480 - 95 + 67.5
    expect(r.ltp).toBeCloseTo((6925 * effektivAkselavstand) / 19925, 1)
  })

  it('legger ikke til førervekt på slepvogn', () => {
    const r = calculateLTPTyngdepunkt({ ...base, vehicleType: 'slepvogn' })
    expect(r.nyttelastForan).toBe(2300)
  })

  it('advarer og gir LTP 0 når nyttelasten ikke er positiv', () => {
    const r = calculateLTPTyngdepunkt({ ...base, egenvektForan: 9000, egenvektBak: 12000 })
    expect(r.ltp).toBe(0)
    expect(r.advarsler.length).toBeGreaterThan(0)
  })
})
