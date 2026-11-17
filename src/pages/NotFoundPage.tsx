import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import { navItems } from '../data/navigation'

export default function NotFoundPage() {
  return (
    <div className="max-w-md mx-auto text-center space-y-6 py-10">
      <div className="text-5xl">🚧</div>
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Fant ikke siden</h1>
        <p className="text-sm text-text-secondary">
          Adressen finnes ikke. Kanskje lenken er gammel eller skrevet feil?
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-colors text-sm"
      >
        <Home className="w-4 h-4" />
        Til forsiden
      </Link>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-secondary border border-border-default text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            <item.icon className={`w-3.5 h-3.5 ${item.colorText}`} />
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
