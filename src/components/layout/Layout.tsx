import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import { navItems } from '../../data/navigation'

const SITE_NAME = 'OTL Sjåførverktøy'

const extraTitles: Record<string, string> = {
  '/kjore-hviletid/kalkulator': 'Kjøretidskalkulator',
}

function pageTitle(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return `${SITE_NAME} – Læringsapp for yrkessjåfører`
  const label = extraTitles[path] ?? navItems.find((item) => item.path === path)?.label
  return `${label ?? 'Fant ikke siden'} – ${SITE_NAME}`
}

export default function Layout() {
  const { pathname } = useLocation()

  // Ny side: riktig fanetittel og start øverst på siden
  useEffect(() => {
    document.title = pageTitle(pathname)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
