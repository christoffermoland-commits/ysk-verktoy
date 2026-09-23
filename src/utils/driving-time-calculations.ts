import type { DrivingSession, DrivingTimeResult, TimelineSegment } from '../types/driving-time'

const MAX_CONTINUOUS_DRIVING = 270 // 4.5 hours in minutes
const REQUIRED_BREAK = 45
const SPLIT_BREAK_FIRST = 15 // Art. 7: delt pause – først minst 15 min ...
const SPLIT_BREAK_SECOND = 30 // ... deretter minst 30 min
const MAX_DAILY_DRIVING = 540 // 9 hours
const MAX_DAILY_DRIVING_EXTENDED = 600 // 10 hours
const DAILY_REST = 11 * 60
const MINUTES_PER_DAY = 1440

function parseTime(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number)
  return h * 60 + m
}

function formatTime(minutes: number): string {
  const totalMinutes = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
}

/** Minutter etter kjørestart, slik at en kjøredag kan gå over midnatt. */
function minutesSinceStart(timeStr: string, startMinutes: number): number {
  return (parseTime(timeStr) - startMinutes + MINUTES_PER_DAY) % MINUTES_PER_DAY
}

/**
 * Beregner kjøretid etter forordning (EF) nr. 561/2006.
 *
 * All tid som ikke er registrert som pause regnes som kjøring. Pauser som
 * starter etter nåværende tid ignoreres, og en pågående pause telles bare
 * frem til nåværende tid.
 */
export function calculateDrivingTime(session: DrivingSession, currentTime: string): DrivingTimeResult {
  const startMinutes = parseTime(session.startTime)
  const now = minutesSinceStart(currentTime, startMinutes)
  const abs = (rel: number) => startMinutes + rel

  const breaks = session.breaks
    .map((b) => ({ start: minutesSinceStart(b.startTime, startMinutes), duration: b.duration }))
    .filter((b) => b.duration > 0 && b.start < now)
    .sort((a, b) => a.start - b.start)

  const timeline: TimelineSegment[] = []
  let totalDrivingMinutes = 0
  let continuousDriving = 0
  let hasFirstSplitPart = false
  let pos = 0

  for (const brk of breaks) {
    const brkStart = Math.max(brk.start, pos)
    const brkEnd = Math.min(brk.start + brk.duration, now)
    if (brkEnd <= brkStart) continue

    if (brkStart > pos) {
      const drivingDuration = brkStart - pos
      totalDrivingMinutes += drivingDuration
      continuousDriving += drivingDuration
      timeline.push({
        type: 'driving',
        startTime: formatTime(abs(pos)),
        endTime: formatTime(abs(brkStart)),
        durationMinutes: drivingDuration,
        label: `Kjøring (${drivingDuration} min)`,
      })
    }

    const breakDuration = brkEnd - brkStart
    timeline.push({
      type: 'break',
      startTime: formatTime(abs(brkStart)),
      endTime: formatTime(abs(brkEnd)),
      durationMinutes: breakDuration,
      label: `Pause (${breakDuration} min)`,
    })

    // 45 min, eller delt pause 15 + 30 min, nullstiller sammenhengende kjøretid
    if (breakDuration >= REQUIRED_BREAK || (hasFirstSplitPart && breakDuration >= SPLIT_BREAK_SECOND)) {
      continuousDriving = 0
      hasFirstSplitPart = false
    } else if (breakDuration >= SPLIT_BREAK_FIRST) {
      hasFirstSplitPart = true
    }

    pos = brkEnd
  }

  // Kjøring fra siste pause frem til nå
  if (now > pos) {
    const drivingDuration = now - pos
    totalDrivingMinutes += drivingDuration
    continuousDriving += drivingDuration
    timeline.push({
      type: 'driving',
      startTime: formatTime(abs(pos)),
      endTime: formatTime(abs(now)),
      durationMinutes: drivingDuration,
      label: `Kjøring (${drivingDuration} min)`,
    })
  }

  const dailyLimit = session.useExtendedDay ? MAX_DAILY_DRIVING_EXTENDED : MAX_DAILY_DRIVING
  const remainingBeforeBreak = Math.max(0, MAX_CONTINUOUS_DRIVING - continuousDriving)
  const remainingDailyDriving = Math.max(0, dailyLimit - totalDrivingMinutes)
  const continuousOverrunMinutes = Math.max(0, continuousDriving - MAX_CONTINUOUS_DRIVING)
  const dailyOverrunMinutes = Math.max(0, totalDrivingMinutes - dailyLimit)

  const nextMandatoryBreakAt = formatTime(abs(now + remainingBeforeBreak))

  // Daglig hvile på 11 timer må få plass innen 24 timer fra start
  const latestEndOfDriving = MINUTES_PER_DAY - DAILY_REST
  const dailyRestStartsAt = formatTime(abs(Math.min(latestEndOfDriving, now + remainingDailyDriving)))

  // Mulig kjøring videre
  if (remainingBeforeBreak > 0 && remainingDailyDriving > 0) {
    const projectedDriving = Math.min(remainingBeforeBreak, remainingDailyDriving)
    timeline.push({
      type: 'projected-driving',
      startTime: formatTime(abs(now)),
      endTime: formatTime(abs(now + projectedDriving)),
      durationMinutes: projectedDriving,
      label: `Mulig kjøring (${projectedDriving} min)`,
    })

    if (projectedDriving === remainingBeforeBreak && remainingDailyDriving > remainingBeforeBreak) {
      const breakStart = now + projectedDriving
      // Er første del av en delt pause tatt, holder det med 30 min
      const breakLength = hasFirstSplitPart ? SPLIT_BREAK_SECOND : REQUIRED_BREAK
      timeline.push({
        type: 'projected-break',
        startTime: formatTime(abs(breakStart)),
        endTime: formatTime(abs(breakStart + breakLength)),
        durationMinutes: breakLength,
        label: `Påkrevd pause (${breakLength} min)`,
      })
    }
  }

  return {
    totalDrivingMinutes,
    continuousDrivingMinutes: continuousDriving,
    remainingBeforeBreak,
    remainingDailyDriving,
    continuousOverrunMinutes,
    dailyOverrunMinutes,
    dailyLimit,
    hasFirstSplitPart,
    nextMandatoryBreakAt,
    dailyRestStartsAt,
    timeline,
  }
}

export { formatTime, parseTime }
