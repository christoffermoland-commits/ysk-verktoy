export type VehicleType = 'lastebil-c' | 'semitrailer' | 'vogntog'

export type WeightClass = 'BK10' | 'BK8' | 'BK6'

export interface LastebilInput {
  egenvekt: number
  nyttelast: number
  tillattTotalvekt: number
  antallAksler: 2 | 3 | 4
}

export interface SemitrailerInput {
  trekkbilEgenvekt: number
  semitrailerEgenvekt: number
  /** Last på semitraileren (kg) – 0 gir bare maks nyttelast */
  last: number
  koplingstrykk: number
  tillattTotalvektTrekkbil: number
  tillattTotalvektSemitrailer: number
  tillattTotalvektKombinasjon: number
}

export interface VogntogInput {
  lastebilEgenvekt: number
  lastebilTillattTotalvekt: number
  tilhengerEgenvekt: number
  tilhengerTillattTotalvekt: number
  /** Samlet last på bil og tilhenger (kg) – 0 gir bare maks nyttelast */
  last: number
  dVerdi: number
  tillattVogntogvekt: number
}

export interface LTPResult {
  totalVekt: number
  maxTillattVekt: number
  /** Maks last kjøretøyet/kombinasjonen kan ta (maks tillatt vekt − egenvekt) */
  maksNyttelast: number
  ledigKapasitet: number
  isLegal: boolean
  limitingFactor: string
  warnings: string[]
}
