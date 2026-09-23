import { describe, it, expect } from 'vitest'
import { calculateLastebilC, calculateSemitrailer, calculateVogntog, requiredDVerdi } from './ltp-calculations'
import type { SemitrailerInput, VogntogInput } from '../types/ltp'

describe('calculateLastebilC', () => {
  it('begrenses av vognkortet når det er lavere enn bruksklassen', () => {
    const r = calculateLastebilC({ egenvekt: 8500, nyttelast: 9000, tillattTotalvekt: 18000, antallAksler: 2 }, 'BK10')
    expect(r.maxTillattVekt).toBe(18000)
    expect(r.maksNyttelast).toBe(9500)
    expect(r.totalVekt).toBe(17500)
    expect(r.ledigKapasitet).toBe(500)
    expect(r.isLegal).toBe(true)
    expect(r.warnings).toContain('Nær maksimal tillatt totalvekt')
  })

  it('begrenses av bruksklassen når den er lavere', () => {
    const r = calculateLastebilC({ egenvekt: 8500, nyttelast: 5000, tillattTotalvekt: 18000, antallAksler: 2 }, 'BK6')
    expect(r.maxTillattVekt).toBe(12000)
    expect(r.limitingFactor).toContain('bruksklasse BK6')
    expect(r.isLegal).toBe(false)
  })
})

describe('calculateSemitrailer', () => {
  const base: SemitrailerInput = {
    trekkbilEgenvekt: 7500,
    semitrailerEgenvekt: 7000,
    last: 0,
    koplingstrykk: 0,
    tillattTotalvektTrekkbil: 0,
    tillattTotalvektSemitrailer: 35000,
    tillattTotalvektKombinasjon: 44000,
  }

  it('bruker semitrailerens tillatte totalvekt som grense', () => {
    const r = calculateSemitrailer(base, 'BK10')
    expect(r.maxTillattVekt).toBe(42500) // 7500 + 35000
    expect(r.maksNyttelast).toBe(28000)
    expect(r.isLegal).toBe(true)
  })

  it('tar med lasten i totalvekten', () => {
    const r = calculateSemitrailer({ ...base, last: 30000 }, 'BK10')
    expect(r.totalVekt).toBe(44500)
    expect(r.isLegal).toBe(false)
  })

  it('bruker kombinasjonsvekten når semitrailerens totalvekt mangler', () => {
    const r = calculateSemitrailer({ ...base, tillattTotalvektSemitrailer: 0 }, 'BK10')
    expect(r.maxTillattVekt).toBe(44000)
  })

  it('blir ikke ulovlig når trekkbilens tillatte totalvekt ikke er fylt inn', () => {
    const r = calculateSemitrailer({ ...base, koplingstrykk: 10000 }, 'BK10')
    expect(r.isLegal).toBe(true)
  })

  it('kontrollerer koplingstrykket mot trekkbilens tillatte totalvekt', () => {
    const r = calculateSemitrailer({ ...base, koplingstrykk: 12000, tillattTotalvektTrekkbil: 18000 }, 'BK10')
    expect(r.isLegal).toBe(false)
    expect(r.warnings[0]).toContain('19500 kg')
  })
})

describe('calculateVogntog', () => {
  const base: VogntogInput = {
    lastebilEgenvekt: 11000,
    lastebilTillattTotalvekt: 26000,
    tilhengerEgenvekt: 6000,
    tilhengerTillattTotalvekt: 24000,
    last: 0,
    dVerdi: 130,
    tillattVogntogvekt: 50000,
  }

  it('beregner maks nyttelast for vogntoget', () => {
    const r = calculateVogntog(base, 'BK10')
    expect(r.maxTillattVekt).toBe(50000)
    expect(r.maksNyttelast).toBe(33000)
    expect(r.isLegal).toBe(true)
  })

  it('begrenses av bruksklassen', () => {
    const r = calculateVogntog(base, 'BK8')
    expect(r.maxTillattVekt).toBe(40000)
    expect(r.maksNyttelast).toBe(23000)
  })

  it('underkjenner for lav D-verdi', () => {
    const r = calculateVogntog({ ...base, dVerdi: 120 }, 'BK10')
    expect(r.isLegal).toBe(false)
  })

  it('underkjenner ikke når D-verdi mangler, men varsler', () => {
    const r = calculateVogntog({ ...base, dVerdi: 0 }, 'BK10')
    expect(r.isLegal).toBe(true)
    expect(r.warnings.some((w) => w.includes('D-verdi'))).toBe(true)
  })

  it('viser hvordan lasten kan fordeles', () => {
    const r = calculateVogntog({ ...base, last: 30000 }, 'BK10')
    expect(r.totalVekt).toBe(47000)
    expect(r.warnings.some((w) => w.includes('maks 15000 kg') && w.includes('maks 18000 kg'))).toBe(true)
  })
})

describe('requiredDVerdi', () => {
  it('bruker D = g × T × R / (T + R) med vekter i tonn', () => {
    expect(requiredDVerdi(26000, 24000)).toBeCloseTo((9.81 * 26 * 24) / 50, 2)
  })
})
