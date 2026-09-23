export interface DrivingRegulation {
  id: string
  category: 'daglig-kjoring' | 'ukentlig-kjoring' | 'pause' | 'daglig-hvile' | 'ukentlig-hvile'
  title: string
  mainRule: string
  maxValue: number
  unit: 'timer' | 'minutter'
  exceptions: string[]
  legalReference: string
}

export interface BreakEntry {
  id: string
  startTime: string
  duration: number
}

export interface DrivingSession {
  startTime: string
  breaks: BreakEntry[]
  /** Bruker en av de to utvidede dagene (10 t) denne uken */
  useExtendedDay?: boolean
}

export interface DrivingTimeResult {
  totalDrivingMinutes: number
  continuousDrivingMinutes: number
  remainingBeforeBreak: number
  remainingDailyDriving: number
  /** Minutter over 4,5 t sammenhengende kjøring */
  continuousOverrunMinutes: number
  /** Minutter over daglig kjøretid */
  dailyOverrunMinutes: number
  /** Daglig grense i minutter (540 eller 600) */
  dailyLimit: number
  /** Første del (15 min) av en delt pause er tatt */
  hasFirstSplitPart: boolean
  nextMandatoryBreakAt: string
  dailyRestStartsAt: string
  timeline: TimelineSegment[]
}

export interface TimelineSegment {
  type: 'driving' | 'break' | 'rest' | 'projected-driving' | 'projected-break' | 'projected-rest'
  startTime: string
  endTime: string
  durationMinutes: number
  label: string
}
