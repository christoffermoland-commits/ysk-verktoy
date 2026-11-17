import type { ReactNode } from 'react'
import type { LTPTyngdepunktInput } from '../../types/ltp-tyngdepunkt'
import type { VehicleGeometry } from '../../utils/ltp-geometry'

interface Props {
  input: LTPTyngdepunktInput
  geometry: VehicleGeometry
  /** LTP i cm foran bakakslingens midtpunkt */
  ltp: number
  ltpFraBakkant: number
  /** Smal skjerm: målene vises som kort under tegningen i stedet for i den */
  compact: boolean
}

/** Forholdet mellom bokstavbredde og skriftstørrelse, brukt til å anslå tekstbredde */
const CHAR_WIDTH = 0.56

interface LabelProps {
  x: number
  y: number
  fs: number
  anchor?: 'start' | 'middle' | 'end'
  className?: string
  bold?: boolean
  children: ReactNode
}

/** Tekst med en kant i bakgrunnsfargen, så den holder seg lesbar over streker. */
function Label({ x, y, fs, anchor = 'middle', className = 'fill-text-primary', bold, children }: LabelProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={fs}
      fontWeight={bold ? 700 : 400}
      textAnchor={anchor}
      className={`${className} stroke-surface-secondary`}
      strokeWidth={fs * 0.35}
      strokeLinejoin="round"
      style={{ paintOrder: 'stroke' }}
    >
      {children}
    </text>
  )
}

interface DimProps {
  x1: number
  x2: number
  y: number
  label: string
  ltp?: boolean
  /** Hvor teksten havner når den ikke får plass mellom målestrekene */
  outside: 'left' | 'right'
  fs: number
  u: number
}

function labelFits(x1: number, x2: number, label: string, fs: number, u: number) {
  return Math.abs(x2 - x1) >= label.length * fs * CHAR_WIDTH + 12 * u
}

/** Målsetting: strek med endestreker og tekst over, eller ved siden av når det er trangt. */
function Dim({ x1, x2, y, label, ltp, outside, fs, u }: DimProps) {
  const a = Math.min(x1, x2)
  const b = Math.max(x1, x2)
  const stroke = ltp ? 'stroke-orange-500' : 'stroke-text-secondary'
  const textClass = ltp ? 'fill-orange-400' : 'fill-text-primary'
  const width = (ltp ? 3 : 2) * u
  const fits = labelFits(a, b, label, fs, u)

  return (
    <g>
      <line x1={a} y1={y} x2={b} y2={y} className={stroke} strokeWidth={width} />
      <line x1={a} y1={y - 10 * u} x2={a} y2={y + 10 * u} className={stroke} strokeWidth={width} />
      <line x1={b} y1={y - 10 * u} x2={b} y2={y + 10 * u} className={stroke} strokeWidth={width} />
      {fits ? (
        <Label x={(a + b) / 2} y={y - 9 * u} fs={fs} className={textClass} bold={ltp}>{label}</Label>
      ) : outside === 'left' ? (
        <Label x={a - 12 * u} y={y + fs * 0.35} fs={fs} anchor="end" className={textClass} bold={ltp}>{label}</Label>
      ) : (
        <Label x={b + 12 * u} y={y + fs * 0.35} fs={fs} anchor="start" className={textClass} bold={ltp}>{label}</Label>
      )}
    </g>
  )
}

/**
 * Forslag A: sidetegning i riktig målestokk. Alle mål er i cm, x = 0 er (første)
 * foraksel og y = 0 er bakken (oppover er negativ y).
 */
export default function LTPSideView({ input, geometry: g, ltp, ltpFraBakkant, compact }: Props) {
  const type = input.vehicleType
  const lastRear = g.rearAxles[g.rearAxles.length - 1]
  const lastFront = g.frontAxles[g.frontAxles.length - 1]
  const harBoggi = g.rearAxles.length > 1
  const ltpX = g.rearPoint - ltp
  const lr = g.lasterom
  const lasteromForanForaksel = type === 'lastebil' && lr !== null && lr.start < 0

  const wheelR = type === 'slepvogn' ? 45 : 50
  const cargoTop = type === 'slepvogn' ? -380 : -372
  const cargoBottom = type === 'slepvogn' ? -140 : -128

  // Førerhuset får plass foran lasterommet når det er mulig
  const cabBack = lr ? Math.min(72, Math.max(10, lr.start - 12)) : 72
  const cabFront = cabBack - 217
  const bodyFront = type === 'buss' ? -265 : type === 'slepvogn' ? -245 : cabFront
  const bodyEnd = Math.max(lr?.end ?? -Infinity, lastRear + (type === 'buss' ? 280 : 80))

  // Utsnitt og skalering: tekst og streker skaleres med bredden, så de er like store på skjermen
  const baseMin = Math.min(bodyFront, lr?.start ?? Infinity, ltpX) - 40
  const baseMax = Math.max(bodyEnd, lr?.end ?? -Infinity, ltpX) + 40
  const u = (baseMax - baseMin) / 880
  const fs = 22 * u

  const ltpLabel = `${Math.round(ltp)} cm`
  const bakkantLabel = `${Math.round(ltpFraBakkant)} cm fra bakkant`
  const akselLabel = `Akselavstand ${Math.round(g.effektivAkselavstand)} cm${harBoggi || g.frontAxles.length > 1 ? ' (midt–midt)' : ''}`

  // Tekst som må stå utenfor en kort målestrek trenger plass til venstre for LTP
  let minX = baseMin
  let maxX = baseMax
  if (!compact) {
    const needLeft = [
      [ltpX, g.rearPoint, ltpLabel],
      ...(lr ? [[ltpX, lr.end, bakkantLabel]] : []),
    ] as [number, number, string][]
    for (const [x1, x2, label] of needLeft) {
      if (!labelFits(x1, x2, label, fs, u)) minX = Math.min(minX, Math.min(x1, x2) - label.length * fs * CHAR_WIDTH - 30 * u)
    }
    if (lr && !labelFits(g.rearPoint, lr.end, `${input.overhengBak} cm`, fs, u)) {
      maxX = Math.max(maxX, lr.end + `${input.overhengBak} cm`.length * fs * CHAR_WIDTH + 30 * u)
    }
  }

  const ltpTop = cargoTop - 28
  const ltpLabelFs = fs * (compact ? 1.8 : 1.15)
  const minY = ltpTop - ltpLabelFs * 1.2 - 12 * u
  const rowAxle = 36 * u
  const row1 = 84 * u
  const row2 = 140 * u
  const row3 = 196 * u
  const lastRow = lr ? row3 : row2
  const maxY = compact ? 24 * u : lastRow + 30 * u

  const frontName = type === 'slepvogn' ? 'Foraksling' : g.frontAxles.length > 1 ? 'Forakslene (midt)' : 'Foraksel'
  const rearName = harBoggi ? 'Boggi (midt)' : type === 'slepvogn' ? 'Bakaksling' : 'Bakaksel'

  const description =
    `LTP ligger ${Math.round(ltp)} cm foran ${rearName.toLowerCase()}` +
    (lr ? `, ${Math.round(ltpFraBakkant)} cm innenfor bakkant av lasterommet.` : '.')

  return (
    <svg
      viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`}
      className="w-full h-auto"
      role="img"
      aria-labelledby="ltp-side-title ltp-side-desc"
    >
      <title id="ltp-side-title">Sidetegning av kjøretøyet med lastens tyngdepunkt</title>
      <desc id="ltp-side-desc">{description}</desc>

      {/* Bakke */}
      <line x1={minX + 10 * u} y1={0} x2={maxX - 10 * u} y2={0} className="stroke-border-default" strokeWidth={3 * u} />

      {/* Kjøretøyet */}
      {type === 'lastebil' && (
        <g>
          <rect x={cabFront + 15} y={-124} width={bodyEnd - cabFront - 15} height={18} rx={4} className="fill-border-default" />
          <path
            d={`M ${cabFront} -112 L ${cabFront} -250 L ${cabFront + 27} -330 Q ${cabFront + 31} -338 ${cabFront + 41} -338 L ${cabBack - 8} -338 Q ${cabBack} -338 ${cabBack} -330 L ${cabBack} -112 Z`}
            className="fill-surface-tertiary stroke-text-muted"
            strokeWidth={4}
          />
          <path d={`M ${cabFront + 12} -250 L ${cabFront + 35} -318 L ${cabFront + 120} -318 L ${cabFront + 120} -250 Z`} className="fill-sky-400/25" />
          <rect x={cabFront + 131} y={-318} width={Math.max(0, cabBack - cabFront - 145)} height={68} rx={4} className="fill-sky-400/15" />
        </g>
      )}

      {type === 'buss' && (
        <g>
          <rect x={bodyFront} y={-325} width={bodyEnd - bodyFront} height={280} rx={30} className="fill-surface-tertiary stroke-text-muted" strokeWidth={4} />
          <rect x={bodyFront + 8} y={-305} width={50} height={130} rx={10} className="fill-sky-400/25" />
          <rect x={bodyFront + 70} y={-300} width={50} height={250} rx={6} className="fill-sky-400/10" />
          {Array.from({ length: Math.max(0, Math.floor((bodyEnd - bodyFront - 260) / 125)) }, (_, i) => (
            <rect key={i} x={bodyFront + 140 + i * 125} y={-300} width={100} height={85} rx={8} className="fill-sky-400/20" />
          ))}
          {[...g.frontAxles, ...g.rearAxles].map((x) => (
            <circle key={`arch-${x}`} cx={x} cy={-wheelR} r={wheelR + 10} className="fill-surface-secondary" />
          ))}
        </g>
      )}

      {type === 'slepvogn' && (
        <g>
          <line x1={g.frontPoint} y1={-82} x2={-220} y2={-88} className="stroke-text-muted" strokeWidth={10} strokeLinecap="round" />
          <circle cx={-228} cy={-88} r={14} className="fill-surface-secondary stroke-text-muted" strokeWidth={6} />
          <rect x={g.frontAxles[0] - 75} y={-122} width={lastFront - g.frontAxles[0] + 150} height={14} rx={3} className="fill-text-muted" />
          <rect
            x={lr?.start ?? -60}
            y={-140}
            width={(lr?.end ?? lastRear + 80) - (lr?.start ?? -60)}
            height={18}
            rx={4}
            className="fill-border-default"
          />
        </g>
      )}

      {/* Lasterom */}
      {lr && (
        <g>
          <rect
            x={lr.start}
            y={type === 'buss' ? -215 : cargoTop}
            width={lr.end - lr.start}
            height={type === 'buss' ? 160 : cargoBottom - cargoTop}
            rx={4}
            className={lasteromForanForaksel ? 'fill-red-500/10 stroke-red-400' : 'fill-orange-500/10 stroke-text-secondary'}
            strokeWidth={3 * u}
            strokeDasharray={`${14 * u} ${8 * u}`}
          />
          {!compact && (
            <Label
              x={lr.start + 14 * u}
              y={type === 'buss' ? -215 + fs * 1.2 : cargoBottom - 14 * u}
              fs={fs * 0.9}
              anchor="start"
              className="fill-text-muted"
            >
              Lasterom {input.lasteromLengde} cm
            </Label>
          )}
        </g>
      )}

      {/* Hjul – på bakken */}
      {[...g.frontAxles, ...g.rearAxles].map((x) => (
        <g key={`wheel-${x}`}>
          <circle cx={x} cy={-wheelR} r={wheelR} className="fill-surface-tertiary stroke-text-secondary" strokeWidth={6} />
          <circle cx={x} cy={-wheelR} r={wheelR * 0.32} className="fill-text-muted" />
        </g>
      ))}

      {/* LTP */}
      <line
        x1={ltpX}
        y1={type === 'buss' ? -55 : cargoBottom}
        x2={ltpX}
        y2={compact ? 0 : lastRow + 12 * u}
        className="stroke-orange-500"
        strokeWidth={3 * u}
        strokeDasharray={`${10 * u} ${6 * u}`}
        opacity={0.6}
      />
      <line x1={ltpX} y1={ltpTop} x2={ltpX} y2={type === 'buss' ? -55 : cargoBottom} className="stroke-orange-500" strokeWidth={5 * u} />
      <g transform={`translate(${ltpX} ${type === 'buss' ? -135 : (cargoTop + cargoBottom) / 2})`}>
        <circle r={20 * u} className="fill-surface-primary stroke-orange-500" strokeWidth={4 * u} />
        <path
          d={`M 0 0 L 0 ${-20 * u} A ${20 * u} ${20 * u} 0 0 1 ${20 * u} 0 Z M 0 0 L 0 ${20 * u} A ${20 * u} ${20 * u} 0 0 1 ${-20 * u} 0 Z`}
          className="fill-orange-500"
        />
      </g>
      <Label x={ltpX} y={ltpTop - 10 * u} fs={ltpLabelFs} className="fill-orange-400" bold>
        LTP
      </Label>

      {/* Målsetting */}
      {!compact && (
        <g>
          <Label x={g.frontPoint} y={rowAxle} fs={fs * 0.9} className="fill-text-secondary">{frontName}</Label>
          <Label x={g.rearPoint} y={rowAxle} fs={fs * 0.9} className="fill-text-secondary">{rearName}</Label>

          <g className="stroke-border-default" strokeWidth={2 * u} strokeDasharray={`${6 * u} ${6 * u}`}>
            <line x1={g.frontPoint} y1={rowAxle + 12 * u} x2={g.frontPoint} y2={row1 + 10 * u} />
            <line x1={g.rearPoint} y1={rowAxle + 12 * u} x2={g.rearPoint} y2={row2 + 10 * u} />
            {lr && <line x1={lr.end} y1={type === 'buss' ? -55 : cargoBottom} x2={lr.end} y2={row3 + 10 * u} />}
          </g>

          <Dim x1={g.frontPoint} x2={g.rearPoint} y={row1} label={akselLabel} outside="right" fs={fs} u={u} />
          <Dim x1={ltpX} x2={g.rearPoint} y={row2} label={ltpLabel} ltp outside="left" fs={fs} u={u} />
          {lr && (
            <>
              <Dim x1={g.rearPoint} x2={lr.end} y={row2} label={`${input.overhengBak} cm`} outside="right" fs={fs} u={u} />
              <Dim x1={ltpX} x2={lr.end} y={row3} label={bakkantLabel} ltp outside="left" fs={fs} u={u} />
            </>
          )}
        </g>
      )}
    </svg>
  )
}
