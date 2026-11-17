import { useState } from 'react'
import { axleLoadsAt, okZone, type VehicleGeometry } from '../../utils/ltp-geometry'
import { useMediaQuery } from '../../hooks/useMediaQuery'

interface Props {
  geometry: VehicleGeometry
  ltp: number
  nyttelastForan: number
  nyttelastBak: number
  totalNyttelast: number
  frontName: string
  rearName: string
}

const fmt = (n: number) => Math.round(n).toLocaleString('nb-NO')

/**
 * Forslag B: kjøretøyet som en vektstang på to akslinger. Eleven flytter lasten
 * og endrer lastvekten, og ser hvordan lasten fordeler seg på akslingene.
 */
export default function LTPBalance({ geometry: g, ltp, nyttelastForan, nyttelastBak, totalNyttelast, frontName, rearName }: Props) {
  const L = g.effektivAkselavstand
  // Glidebryteren går over lasterommet når det er kjent, ellers mellom akslingene
  const dMin = Math.floor(Math.min(g.lasterom ? g.rearPoint - g.lasterom.end : -60, ltp, 0))
  const dMax = Math.ceil(Math.max(g.lasterom ? g.rearPoint - g.lasterom.start : L, ltp))
  const maxVekt = Math.max(100, Math.ceil((totalNyttelast * 1.5) / 100) * 100)

  const compact = useMediaQuery('(max-width: 639px)')
  // Starter eksakt på LTP, så begge akslingene er akkurat fullt utnyttet
  const [d, setD] = useState(ltp)
  const [vekt, setVekt] = useState(totalNyttelast)

  const { foran, bak } = axleLoadsAt(vekt, d, L)
  const zone = okZone(vekt, L, nyttelastForan, nyttelastBak)
  const foranOver = foran - nyttelastForan
  const bakOver = bak - nyttelastBak

  let status: { ok: boolean; text: string }
  if (foran < 0) {
    status = { ok: false, text: `Lasten ligger bak ${rearName.toLowerCase()}. Forakselen avlastes, og kjøretøyet styrer dårlig.` }
  } else if (foranOver > 0.5) {
    status = { ok: false, text: `${frontName} er overbelastet med ${fmt(foranOver)} kg. Flytt lasten bakover.` }
  } else if (bakOver > 0.5) {
    status = { ok: false, text: `${rearName} er overbelastet med ${fmt(bakOver)} kg. Flytt lasten framover.` }
  } else {
    status = { ok: true, text: 'Begge akslingene er innenfor tillatt last.' }
  }

  // Tegning i cm, x = 0 er (første) foraksel
  // Begge akslingene skal alltid synes, også når lasterommet starter bak forakselen.
  // Margen gir plass til akselnavnene, som er sentrert under støttene.
  const spanMin = Math.min(g.rearPoint - dMax, g.frontPoint)
  const spanMax = Math.max(g.rearPoint - dMin, g.rearPoint)
  const textScale = compact ? 1.5 : 1
  const margin = Math.max(60, (spanMax - spanMin) * 0.13 * textScale)
  const xMin = spanMin - margin
  const xMax = spanMax + margin
  const W = xMax - xMin
  const u = W / 760
  const fs = 22 * u * textScale
  const loadW = Math.min(200, W * 0.24)
  const loadX = g.rearPoint - d
  const zoneFra = zone ? g.rearPoint - Math.min(zone.til, dMax) : 0
  const zoneTil = zone ? g.rearPoint - Math.max(zone.fra, dMin) : 0

  return (
    <div className="space-y-4">
      <p className="text-sm text-text-secondary leading-relaxed">
        Kjøretøyet fungerer som en vektstang: jo nærmere en aksling lasten ligger, jo mer bærer den akslingen.
        Det grønne feltet viser hvor lastens tyngdepunkt kan ligge uten at noen aksling blir overbelastet.
        Med full nyttelast krymper feltet til ett punkt – LTP.
      </p>

      <svg viewBox={`${xMin} ${-250 * u} ${W} ${360 * u}`} className="w-full h-auto" role="img" aria-label={`Vektstang: ${fmt(vekt)} kg last ${Math.round(d)} cm foran ${rearName.toLowerCase()}`}>
        <line x1={g.rearPoint - ltp} y1={-215 * u} x2={g.rearPoint - ltp} y2={20 * u} className="stroke-orange-500" strokeWidth={2 * u} strokeDasharray={`${8 * u} ${6 * u}`} opacity={0.7} />
        <text x={g.rearPoint - ltp} y={-222 * u} fontSize={fs} textAnchor="middle" className="fill-orange-400">LTP</text>

        <rect x={xMin + 20 * u} y={-12 * u} width={W - 40 * u} height={24 * u} rx={6 * u} className="fill-border-default" />
        {/* Ved full last er feltet ett punkt, så det får en minstebredde for å synes */}
        {zone && (
          <rect x={Math.min(zoneFra, (zoneFra + zoneTil) / 2 - 3 * u)} y={-12 * u} width={Math.max(zoneTil - zoneFra, 6 * u)} height={24 * u} className="fill-green-500/80" />
        )}

        {[g.frontPoint, g.rearPoint].map((x) => (
          <polygon key={x} points={`${x},${12 * u} ${x - 34 * u},${70 * u} ${x + 34 * u},${70 * u}`} className="fill-surface-tertiary stroke-text-secondary" strokeWidth={3 * u} />
        ))}
        <text x={g.frontPoint} y={98 * u} fontSize={fs} textAnchor="middle" className="fill-text-secondary">{frontName}</text>
        <text x={g.rearPoint} y={98 * u} fontSize={fs} textAnchor="middle" className="fill-text-secondary">{rearName}</text>

        <g transform={`translate(${loadX} 0)`}>
          <rect x={-loadW / 2} y={-132 * u} width={loadW} height={120 * u} rx={6 * u} className={status.ok ? 'fill-orange-500/20 stroke-orange-500' : 'fill-red-500/20 stroke-red-400'} strokeWidth={3 * u} />
          <line x1={0} y1={-190 * u} x2={0} y2={-140 * u} className="stroke-text-primary" strokeWidth={4 * u} />
          <polygon points={`${-12 * u},${-148 * u} ${12 * u},${-148 * u} 0,${-132 * u}`} className="fill-text-primary" />
          <text y={-62 * u} fontSize={fs * 1.1} fontWeight={700} textAnchor="middle" className="fill-text-primary">{fmt(vekt)} kg</text>
        </g>
      </svg>

      <div className="space-y-3">
        <label className="block">
          <span className="flex justify-between text-sm text-text-secondary">
            <span>Lastens tyngdepunkt</span>
            <span>{Math.round(d)} cm foran {rearName.toLowerCase()}</span>
          </span>
          <input type="range" min={dMin} max={dMax} step="any" value={d} onChange={(e) => setD(Math.round(Number(e.target.value)))} className="w-full mt-2 accent-orange-500" />
        </label>
        <label className="block">
          <span className="flex justify-between text-sm text-text-secondary">
            <span>Lastvekt</span>
            <span>{fmt(vekt)} kg</span>
          </span>
          <input type="range" min={0} max={maxVekt} step={1} value={vekt} onChange={(e) => setVekt(Math.round(Number(e.target.value) / 50) * 50)} className="w-full mt-2 accent-orange-500" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setD(ltp)} className="px-3 py-1.5 text-xs rounded-lg border border-border-default text-text-secondary hover:text-text-primary transition-colors">
            Plasser på LTP
          </button>
          <button type="button" onClick={() => setVekt(totalNyttelast)} className="px-3 py-1.5 text-xs rounded-lg border border-border-default text-text-secondary hover:text-text-primary transition-colors">
            Full nyttelast
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <AxleBar name={frontName} load={foran} max={nyttelastForan} />
        <AxleBar name={rearName} load={bak} max={nyttelastBak} />
      </div>

      <div className={`text-sm rounded-xl p-3 ${status.ok ? 'bg-success/10 text-green-300' : 'bg-danger/10 text-red-300'}`} role="status">
        {status.text}
      </div>
    </div>
  )
}

function AxleBar({ name, load, max }: { name: string; load: number; max: number }) {
  const over = load > max + 0.5
  const pct = max > 0 ? Math.max(0, Math.min(100, (load / max) * 100)) : 100
  return (
    <div className="bg-surface-tertiary rounded-xl p-3">
      <div className="text-xs text-text-secondary">{name}</div>
      <div className={`text-lg font-bold ${over ? 'text-danger' : 'text-text-primary'}`}>{fmt(load)} kg</div>
      <div className="h-2 bg-border-default rounded-full mt-1.5 overflow-hidden">
        <div className={`h-full rounded-full transition-all ${over ? 'bg-danger' : 'bg-success'}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="text-xs text-text-muted mt-1">av maks {fmt(max)} kg</div>
    </div>
  )
}
