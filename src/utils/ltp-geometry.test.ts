import { describe, it, expect } from 'vitest'
import { axleLoadsAt, computeVehicleGeometry, okZone } from './ltp-geometry'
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
  lasteromLengde: 560,
  overhengBak: 150,
}

describe('computeVehicleGeometry', () => {
  it('plasserer aksler og lasterom for 2-akslet lastebil', () => {
    const g = computeVehicleGeometry(base)
    expect(g.frontAxles).toEqual([0])
    expect(g.rearAxles).toEqual([480])
    expect(g.effektivAkselavstand).toBe(480)
    expect(g.lasterom).toEqual({ start: 70, end: 630 })
  })

  it('måler mellom midtpunktene for 4 aksler', () => {
    const g = computeVehicleGeometry({ ...base, antallAksler: '4-aksler', forakselAvstand: 190, boggiAvstand: 135 })
    expect(g.frontAxles).toEqual([0, 190])
    expect(g.rearAxles).toEqual([480, 615])
    expect(g.frontPoint).toBe(95)
    expect(g.rearPoint).toBe(547.5)
    expect(g.effektivAkselavstand).toBe(452.5)
  })

  it('gir samme LTP-arm som beregningen', () => {
    const input = { ...base, antallAksler: '4-aksler' as const, forakselAvstand: 190, boggiAvstand: 135, tillattAksellastForan: 16000, tillattAksellastBak: 19000, egenvektForan: 9000, egenvektBak: 6000 }
    const g = computeVehicleGeometry(input)
    const r = calculateLTPTyngdepunkt(input)
    expect(r.ltp).toBeCloseTo((r.nyttelastForan * g.effektivAkselavstand) / r.totalNyttelast, 1)
  })

  it('har ikke lasterom når lengde eller overheng mangler', () => {
    expect(computeVehicleGeometry({ ...base, lasteromLengde: 0 }).lasterom).toBeNull()
    expect(computeVehicleGeometry({ ...base, overhengBak: 0 }).lasterom).toBeNull()
  })
})

describe('axleLoadsAt', () => {
  it('fordeler lasten som en vektstang', () => {
    expect(axleLoadsAt(9600, 120, 480)).toEqual({ foran: 2400, bak: 7200 })
  })

  it('legger hele lasten på bakakselen når den står rett over den', () => {
    expect(axleLoadsAt(5000, 0, 480)).toEqual({ foran: 0, bak: 5000 })
  })
})

describe('okZone', () => {
  it('krymper til LTP ved full nyttelast', () => {
    const zone = okZone(9925, 480, 2225, 7700)
    const ltp = (2225 * 480) / 9925
    expect(zone?.fra).toBeCloseTo(ltp, 6)
    expect(zone?.til).toBeCloseTo(ltp, 6)
  })

  it('er bredere med lettere last', () => {
    const zone = okZone(5000, 480, 2225, 7700)
    expect(zone?.fra).toBe(0)
    expect(zone?.til).toBeCloseTo(213.6, 1)
  })

  it('finnes ikke når lasten er tyngre enn nyttelasten', () => {
    expect(okZone(12000, 480, 2225, 7700)).toBeNull()
  })
})

describe('advarsel om lasterom og førerhus', () => {
  it('advarer når lasterommet starter foran forakselen på lastebil', () => {
    const r = calculateLTPTyngdepunkt({ ...base, lasteromLengde: 720 })
    expect(r.advarsler.some((a) => a.includes('førerhuset'))).toBe(true)
  })

  it('advarer ikke for slepvogn', () => {
    const r = calculateLTPTyngdepunkt({ ...base, vehicleType: 'slepvogn', lasteromLengde: 720 })
    expect(r.advarsler.some((a) => a.includes('førerhuset'))).toBe(false)
  })
})
