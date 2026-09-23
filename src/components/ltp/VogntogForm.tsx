import { useState } from 'react'
import { Calculator } from 'lucide-react'
import type { WeightClass, VogntogInput } from '../../types/ltp'
import { calculateVogntog } from '../../utils/ltp-calculations'
import LTPResult from './LTPResult'

interface Props {
  weightClass: WeightClass
}

const inputClass = 'w-full px-3 py-2.5 bg-surface-tertiary border border-border-default rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent'

export default function VogntogForm({ weightClass }: Props) {
  const [input, setInput] = useState<VogntogInput>({
    lastebilEgenvekt: 0,
    lastebilTillattTotalvekt: 0,
    tilhengerEgenvekt: 0,
    tilhengerTillattTotalvekt: 0,
    last: 0,
    dVerdi: 0,
    tillattVogntogvekt: 0,
  })
  const [showResult, setShowResult] = useState(false)

  const update = (field: keyof VogntogInput, value: number) => {
    setInput({ ...input, [field]: value })
    setShowResult(false)
  }

  const canCalculate =
    input.lastebilEgenvekt > 0 &&
    input.lastebilTillattTotalvekt > 0 &&
    input.tilhengerEgenvekt > 0 &&
    input.tilhengerTillattTotalvekt > 0 &&
    input.tillattVogntogvekt > 0

  const result = canCalculate ? calculateVogntog(input, weightClass) : null

  return (
    <div>
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-accent mb-3 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold">1</span>
          Lastebil (vognkort lastebil)
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Egenvekt lastebil (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Felt G</p>
            <input type="number" value={input.lastebilEgenvekt || ''} onChange={(e) => update('lastebilEgenvekt', parseInt(e.target.value) || 0)} placeholder="f.eks. 11 000" className={inputClass} inputMode="numeric" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tillatt totalvekt lastebil (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Felt F.2</p>
            <input type="number" value={input.lastebilTillattTotalvekt || ''} onChange={(e) => update('lastebilTillattTotalvekt', parseInt(e.target.value) || 0)} placeholder="f.eks. 26 000" className={inputClass} inputMode="numeric" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tillatt vogntogvekt (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Felt F.3 på lastebilens vognkort</p>
            <input type="number" value={input.tillattVogntogvekt || ''} onChange={(e) => update('tillattVogntogvekt', parseInt(e.target.value) || 0)} placeholder="f.eks. 50 000" className={inputClass} inputMode="numeric" />
          </div>
        </div>
      </div>

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-purple-500/10 flex items-center justify-center text-xs font-bold">2</span>
          Tilhenger (vognkort tilhenger)
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Egenvekt tilhenger (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Felt G</p>
            <input type="number" value={input.tilhengerEgenvekt || ''} onChange={(e) => update('tilhengerEgenvekt', parseInt(e.target.value) || 0)} placeholder="f.eks. 6 000" className={inputClass} inputMode="numeric" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tillatt totalvekt tilhenger (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Felt F.2</p>
            <input type="number" value={input.tilhengerTillattTotalvekt || ''} onChange={(e) => update('tilhengerTillattTotalvekt', parseInt(e.target.value) || 0)} placeholder="f.eks. 24 000" className={inputClass} inputMode="numeric" />
          </div>
        </div>
      </div>

      <div className="mb-5">
        <h3 className="text-sm font-semibold text-teal-400 mb-3 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-teal-500/10 flex items-center justify-center text-xs font-bold">3</span>
          Kopling og last
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">D-verdi (kN)</label>
            <p className="text-xs text-text-muted mb-1.5">Står på typeskiltet til koplingen (valgfri)</p>
            <input type="number" value={input.dVerdi || ''} onChange={(e) => update('dVerdi', parseFloat(e.target.value) || 0)} placeholder="f.eks. 130" className={inputClass} inputMode="decimal" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last (kg)</label>
            <p className="text-xs text-text-muted mb-1.5">Samlet last på bil og tilhenger (valgfri)</p>
            <input type="number" value={input.last || ''} onChange={(e) => update('last', parseInt(e.target.value) || 0)} placeholder="f.eks. 30 000" className={inputClass} inputMode="numeric" />
          </div>
        </div>
      </div>

      {/* Calculate button */}
      <button
        onClick={() => setShowResult(true)}
        disabled={!canCalculate}
        className="w-full mt-2 flex items-center justify-center gap-2 px-5 py-3 bg-accent hover:bg-accent-hover disabled:bg-surface-tertiary disabled:text-text-muted text-white font-semibold rounded-xl transition-colors"
      >
        <Calculator className="w-5 h-5" />
        Beregn nyttelast
      </button>

      {!canCalculate && (
        <p className="text-xs text-text-muted text-center mt-2">
          Fyll inn egenvekt og tillatt totalvekt for bil og tilhenger, og tillatt vogntogvekt
        </p>
      )}

      {showResult && result && <LTPResult result={result} />}
    </div>
  )
}
