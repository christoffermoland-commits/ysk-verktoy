export type LTPVehicleType = 'lastebil' | 'buss' | 'slepvogn'

/** 3-aksler = 1 foraksel + boggi bak. 4-aksler = 2 foraksler + boggi bak (8x4). */
export type AxleConfig = '2-aksler' | '3-aksler' | '4-aksler'

export interface LTPTyngdepunktInput {
  /** Type kjøretøy */
  vehicleType: LTPVehicleType
  /** Egenvekt på foraksel (kg) – fra vognkort eller veiing */
  egenvektForan: number
  /** Egenvekt på bakaksel/boggi (kg) – fra vognkort eller veiing */
  egenvektBak: number
  /** Tillatt aksellast foran (kg) – fra vognkort */
  tillattAksellastForan: number
  /** Tillatt aksellast bak/boggi (kg) – fra vognkort */
  tillattAksellastBak: number
  /** Akselavstand i cm – fra (1.) foraksel til (1.) bakaksel */
  akselavstand: number
  /** Avstand mellom de to forakslene (cm) – kun for 4-akslet */
  forakselAvstand: number
  /** Antall aksler */
  antallAksler: AxleConfig
  /** Avstand mellom aksler i boggi (cm) – kun for 3-akslet+ */
  boggiAvstand: number
  /** Lengde på lasterommet i cm */
  lasteromLengde: number
  /** Avstand fra bakaksel (eller boggi midtpunkt) til bakre kant av lasterommet (cm) */
  overhengBak: number
}

export interface LTPTyngdepunktResult {
  /** LTP i cm målt fra bakaksel/boggi midtpunkt */
  ltp: number
  /** Nyttelast som kan lastes på foraksel (kg) */
  nyttelastForan: number
  /** Nyttelast som kan lastes på bakaksel/boggi (kg) */
  nyttelastBak: number
  /** Total nyttelast (kg) */
  totalNyttelast: number
  /** LTP som prosent av akselavstanden (fra bak) */
  ltpProsent: number
  /** Avstand fra bakre kant av lasterom til LTP (cm) */
  ltpFraLasteromBakkant: number
  /** Forklaring av beregningen */
  forklaring: string[]
  /** Eventuelle advarsler */
  advarsler: string[]
}
