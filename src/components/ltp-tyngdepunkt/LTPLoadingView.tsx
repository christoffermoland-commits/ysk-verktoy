import type { VehicleGeometry } from '../../utils/ltp-geometry'

interface Props {
  geometry: VehicleGeometry
  lasteromLengde: number
  ltpFraBakkant: number
}

const meter = (cm: number) =>
  (cm / 100).toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/**
 * Forslag C: lasterommet sett fra siden med målebånd fra bakdøra, og en
 * pallestabel som viser hvor midten av lasten skal stå.
 */
export default function LTPLoadingView({ geometry: g, lasteromLengde: L, ltpFraBakkant }: Props) {
  const lr = g.lasterom
  if (!lr) return null

  // x = 0 er fronten av lasterommet, x = L er bakdøra
  const ltpX = L - ltpFraBakkant
  const innenfor = ltpX >= 0 && ltpX <= L
  const W = L + 80
  const u = W / 680
  const fs = 22 * u
  const loadW = Math.min(Math.max(L * 0.35, 120), 260)
  const loadStart = Math.min(Math.max(ltpX - loadW / 2, 0), L - loadW)
  const tickStep = L > 900 ? 200 : 100
  const avstandLabel = `${meter(ltpFraBakkant)} m inn fra bakdøra`
  const labelFits = ltpFraBakkant >= avstandLabel.length * fs * 0.56 + 20 * u
  const axles = [...g.frontAxles, ...g.rearAxles].map((x) => x - lr.start).filter((x) => x >= 0 && x <= L)

  return (
    <div className="space-y-3">
      <svg
        viewBox={`${-40 * u} ${-285 * u} ${W} ${410 * u}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Lasterom på ${L} cm. Midten av lasten skal stå ${meter(ltpFraBakkant)} meter inn fra bakdøra.`}
      >
        <text x={8 * u} y={-215 * u} fontSize={fs * 0.85} className="fill-text-muted">Front</text>
        <text x={L} y={-215 * u} fontSize={fs * 0.85} textAnchor="end" className="fill-text-muted">Bakdør</text>
        <rect x={0} y={-200 * u} width={L} height={200 * u} rx={6 * u} className="fill-orange-500/5 stroke-text-secondary" strokeWidth={3 * u} />

        {axles.map((x) => (
          <circle key={x} cx={x} cy={28 * u} r={26 * u} className="fill-surface-tertiary stroke-text-muted" strokeWidth={3 * u} />
        ))}

        {innenfor && (
          <g>
            <rect x={loadStart} y={-120 * u} width={loadW} height={120 * u} rx={4 * u} className="fill-orange-500/20 stroke-orange-500" strokeWidth={3 * u} />
            <line x1={ltpX} y1={-120 * u} x2={ltpX} y2={0} className="stroke-orange-500" strokeWidth={2 * u} strokeDasharray={`${6 * u} ${5 * u}`} />
            {loadW >= 9 * fs && (
              <text x={loadStart + loadW / 2} y={-55 * u} fontSize={fs * 0.9} fontWeight={700} textAnchor="middle" className="fill-text-primary">
                Midten av lasten
              </text>
            )}
            <line x1={ltpX} y1={-250 * u} x2={ltpX} y2={-126 * u} className="stroke-orange-500" strokeWidth={4 * u} />
            <polygon points={`${ltpX - 12 * u},${-140 * u} ${ltpX + 12 * u},${-140 * u} ${ltpX},${-122 * u}`} className="fill-orange-500" />
            <text x={ltpX} y={-256 * u} fontSize={fs} fontWeight={700} textAnchor="middle" className="fill-orange-400">LTP</text>
            <line x1={ltpX} y1={-165 * u} x2={L - 4 * u} y2={-165 * u} className="stroke-orange-500" strokeWidth={3 * u} />
            <text
              x={labelFits ? (ltpX + L) / 2 : ltpX - 10 * u}
              y={labelFits ? -174 * u : -158 * u}
              fontSize={fs}
              fontWeight={700}
              textAnchor={labelFits ? 'middle' : 'end'}
              className="fill-orange-400"
            >
              {avstandLabel}
            </text>
          </g>
        )}

        {/* Målebånd fra bakdøra */}
        <rect x={0} y={60 * u} width={L} height={20 * u} rx={3 * u} className="fill-yellow-500" />
        {Array.from({ length: Math.floor(L / 50) + 1 }, (_, i) => i * 50).map((cm) => (
          <g key={cm}>
            <line x1={L - cm} x2={L - cm} y1={60 * u} y2={(cm % 100 === 0 ? 80 : 71) * u} className="stroke-surface-primary" strokeWidth={2 * u} />
            {cm % tickStep === 0 && (
              <text x={L - cm} y={106 * u} fontSize={fs * 0.85} textAnchor="middle" className="fill-text-secondary">
                {cm === 0 ? '0' : `${cm / 100} m`}
              </text>
            )}
          </g>
        ))}
      </svg>

      {!innenfor && (
        <p className="text-sm text-warning">LTP havner utenfor lasterommet – kontroller lengden på lasterommet og overhenget.</p>
      )}
    </div>
  )
}
