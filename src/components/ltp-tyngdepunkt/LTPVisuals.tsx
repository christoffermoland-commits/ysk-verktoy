import { useState } from 'react'
import { ChevronDown, Ruler, Package, Scale } from 'lucide-react'
import type { LTPTyngdepunktInput, LTPTyngdepunktResult } from '../../types/ltp-tyngdepunkt'
import { computeVehicleGeometry } from '../../utils/ltp-geometry'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import LTPSideView from './LTPSideView'
import LTPLoadingView from './LTPLoadingView'
import LTPBalance from './LTPBalance'

interface Props {
  input: LTPTyngdepunktInput
  result: LTPTyngdepunktResult
}

type View = 'side' | 'lasting'

const meter = (cm: number) =>
  (cm / 100).toLocaleString('nb-NO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function LTPVisuals({ input, result }: Props) {
  const geometry = computeVehicleGeometry(input)
  const compact = useMediaQuery('(max-width: 639px)')
  const [view, setView] = useState<View>('side')
  const [showBalance, setShowBalance] = useState(false)

  const lr = geometry.lasterom
  const activeView: View = lr ? view : 'side'
  const harBoggi = geometry.rearAxles.length > 1
  const frontName = input.vehicleType === 'slepvogn' ? 'Forakslingen' : geometry.frontAxles.length > 1 ? 'Forakslene' : 'Forakselen'
  const rearName = harBoggi ? 'Boggien' : input.vehicleType === 'slepvogn' ? 'Bakakslingen' : 'Bakakselen'

  const tabs: { id: View; label: string; icon: typeof Ruler; disabled: boolean }[] = [
    { id: 'side', label: 'Sidetegning', icon: Ruler, disabled: false },
    { id: 'lasting', label: 'Lasting', icon: Package, disabled: !lr },
  ]

  const dims = [
    { value: `${Math.round(result.ltp)} cm`, label: `LTP foran ${harBoggi ? 'boggi midtpunkt' : 'bakaksel'}`, ltp: true },
    ...(lr ? [{ value: `${meter(result.ltpFraLasteromBakkant)} m`, label: 'inn fra bakdøra', ltp: true }] : []),
    ...(lr ? [{ value: `${meter(input.lasteromLengde - result.ltpFraLasteromBakkant)} m`, label: 'fra fronten av lasterommet', ltp: false }] : []),
    { value: `${Math.round(geometry.effektivAkselavstand)} cm`, label: harBoggi || geometry.frontAxles.length > 1 ? 'akselavstand (midt–midt)' : 'akselavstand', ltp: false },
  ]

  return (
    <div className="space-y-4">
      <div className="bg-surface-secondary rounded-xl border border-border-default p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-sm font-semibold">Plassering av LTP</h2>
          <div className="flex gap-1 bg-surface-tertiary rounded-lg p-1" role="tablist" aria-label="Velg visning">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeView === t.id}
                disabled={t.disabled}
                title={t.disabled ? 'Fyll inn lasteromlengde og overheng bak for å se lastevisningen' : undefined}
                onClick={() => setView(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  activeView === t.id ? 'bg-orange-500/20 text-orange-300' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeView === 'side' ? (
          <LTPSideView input={input} geometry={geometry} ltp={result.ltp} ltpFraBakkant={result.ltpFraLasteromBakkant} compact={compact} />
        ) : (
          <LTPLoadingView geometry={geometry} lasteromLengde={input.lasteromLengde} ltpFraBakkant={result.ltpFraLasteromBakkant} />
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {dims.map((d) => (
            <div key={d.label} className="bg-surface-tertiary rounded-lg px-3 py-2">
              <div className={`text-base font-bold ${d.ltp ? 'text-orange-400' : 'text-text-primary'}`}>{d.value}</div>
              <div className="text-xs text-text-secondary">{d.label}</div>
            </div>
          ))}
        </div>

        {!lr && (
          <p className="text-xs text-text-muted">
            Fyll inn lasteromlengde og overheng bak for å se lasterommet og avstanden fra bakdøra.
          </p>
        )}
      </div>

      {result.totalNyttelast > 0 && (
        <div className="bg-surface-secondary rounded-xl border border-border-default overflow-hidden">
          <button
            type="button"
            onClick={() => setShowBalance(!showBalance)}
            aria-expanded={showBalance}
            className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-surface-tertiary/50 transition-colors"
          >
            <span className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-orange-400 flex-shrink-0" />
              <span>
                <span className="block text-sm font-semibold">Forstå LTP – flytt lasten selv</span>
                <span className="block text-xs text-text-secondary">Se hvordan plasseringen fordeler lasten på akslingene</span>
              </span>
            </span>
            <ChevronDown className={`w-4 h-4 text-text-muted flex-shrink-0 transition-transform ${showBalance ? 'rotate-180' : ''}`} />
          </button>
          {showBalance && (
            <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-border-subtle">
              <LTPBalance
                key={`${result.ltp}-${result.totalNyttelast}`}
                geometry={geometry}
                ltp={result.ltp}
                nyttelastForan={result.nyttelastForan}
                nyttelastBak={result.nyttelastBak}
                totalNyttelast={result.totalNyttelast}
                frontName={frontName}
                rearName={rearName}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
