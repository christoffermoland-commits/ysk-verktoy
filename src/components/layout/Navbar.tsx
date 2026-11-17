import { useEffect, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { navItems } from '../../data/navigation'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  // Lukk mobilmenyen ved all navigasjon, også via logoen
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-50 bg-surface-secondary/80 backdrop-blur-md border-b border-border-default">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 min-w-0 text-text-primary hover:text-accent transition-colors">
          {/* Logoen er laget for lys bakgrunn */}
          <span className="flex-shrink-0 bg-white rounded-lg p-1">
            <img src="/otl-logo-web.png" alt="OTL Agder" className="h-8 w-auto" />
          </span>
          <span className="font-bold text-lg whitespace-nowrap">OTL Sjåførverktøy</span>
        </Link>

        {/* Desktop nav – korte navn så alt får plass på én linje */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={item.label}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-tertiary'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.shortLabel}
            </NavLink>
          ))}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Lukk meny' : 'Åpne meny'}
          aria-expanded={mobileOpen}
          className="lg:hidden flex-shrink-0 p-3 -mr-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-tertiary transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="lg:hidden border-t border-border-default bg-surface-secondary px-4 pb-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent/10 text-accent'
                    : 'text-text-secondary hover:text-text-primary'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <div>
                <div>{item.label}</div>
                <div className="text-xs text-text-muted">{item.description}</div>
              </div>
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
