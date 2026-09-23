import { describe, it, expect } from 'vitest'
import { calculateDrivingTime } from './driving-time-calculations'
import type { BreakEntry } from '../types/driving-time'

let nextId = 0
const brk = (startTime: string, duration: number): BreakEntry => ({ id: String(nextId++), startTime, duration })

describe('calculateDrivingTime', () => {
  it('regner kjøretid uten pauser', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [] }, '10:00')
    expect(r.totalDrivingMinutes).toBe(240)
    expect(r.remainingBeforeBreak).toBe(30)
    expect(r.remainingDailyDriving).toBe(300)
    expect(r.nextMandatoryBreakAt).toBe('10:30')
  })

  it('nullstiller sammenhengende kjøretid etter 45 min pause', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [brk('10:30', 45)] }, '11:15')
    expect(r.totalDrivingMinutes).toBe(270)
    expect(r.continuousDrivingMinutes).toBe(0)
    expect(r.remainingBeforeBreak).toBe(270)
  })

  it('godtar delt pause 15 + 30 min', () => {
    const r = calculateDrivingTime(
      { startTime: '06:00', breaks: [brk('08:00', 15), brk('10:15', 30)] },
      '11:00'
    )
    expect(r.totalDrivingMinutes).toBe(255)
    expect(r.continuousDrivingMinutes).toBe(15)
    expect(r.remainingBeforeBreak).toBe(255)
  })

  it('godtar ikke delt pause i feil rekkefølge (30 + 15)', () => {
    const r = calculateDrivingTime(
      { startTime: '06:00', breaks: [brk('08:00', 30), brk('10:30', 15)] },
      '11:00'
    )
    expect(r.continuousDrivingMinutes).toBe(255)
    expect(r.remainingBeforeBreak).toBe(15)
  })

  it('teller ikke pauser under 15 min som første del av delt pause', () => {
    const r = calculateDrivingTime(
      { startTime: '06:00', breaks: [brk('08:00', 10), brk('09:00', 30)] },
      '10:00'
    )
    expect(r.continuousDrivingMinutes).toBe(200)
  })

  it('foreslår 30 min pause når første del av delt pause er tatt', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [brk('08:00', 15)] }, '09:00')
    expect(r.hasFirstSplitPart).toBe(true)
    const projectedBreak = r.timeline.find((s) => s.type === 'projected-break')
    expect(projectedBreak?.durationMinutes).toBe(30)
  })

  it('ignorerer pauser som starter etter nåværende tid', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [brk('10:00', 45)] }, '08:00')
    expect(r.totalDrivingMinutes).toBe(120)
    expect(r.remainingBeforeBreak).toBe(150)
  })

  it('teller en pågående pause bare frem til nåværende tid', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [brk('09:30', 45)] }, '09:45')
    expect(r.totalDrivingMinutes).toBe(210)
    expect(r.continuousDrivingMinutes).toBe(210)
    expect(r.hasFirstSplitPart).toBe(true)
  })

  it('bruker 9 timer som standard og 10 timer ved utvidet dag', () => {
    const breaks = [brk('10:30', 45), brk('15:00', 45)]
    const normal = calculateDrivingTime({ startTime: '06:00', breaks }, '16:45')
    expect(normal.totalDrivingMinutes).toBe(555)
    expect(normal.dailyLimit).toBe(540)
    expect(normal.remainingDailyDriving).toBe(0)
    expect(normal.dailyOverrunMinutes).toBe(15)

    const extended = calculateDrivingTime({ startTime: '06:00', breaks, useExtendedDay: true }, '16:45')
    expect(extended.dailyLimit).toBe(600)
    expect(extended.remainingDailyDriving).toBe(45)
    expect(extended.dailyOverrunMinutes).toBe(0)
  })

  it('varsler når 4,5 timer sammenhengende kjøring er overskredet', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [] }, '11:00')
    expect(r.remainingBeforeBreak).toBe(0)
    expect(r.continuousOverrunMinutes).toBe(30)
  })

  it('håndterer kjøring over midnatt', () => {
    const r = calculateDrivingTime({ startTime: '22:00', breaks: [brk('23:30', 30)] }, '01:00')
    expect(r.totalDrivingMinutes).toBe(150)
    expect(r.timeline[0]).toMatchObject({ startTime: '22:00', endTime: '23:30' })
  })

  it('beregner seneste start på daglig hvile', () => {
    const r = calculateDrivingTime({ startTime: '06:00', breaks: [] }, '07:00')
    expect(r.dailyRestStartsAt).toBe('15:00')
    // Lang pause midt på dagen: 3 t kjørt kl. 14, 7 t igjen ville gitt 21:00,
    // men 11 t hvile må få plass innen 24 t fra start → senest 19:00
    const late = calculateDrivingTime(
      { startTime: '06:00', breaks: [brk('08:00', 300)], useExtendedDay: true },
      '14:00'
    )
    expect(late.dailyRestStartsAt).toBe('19:00')
  })
})
