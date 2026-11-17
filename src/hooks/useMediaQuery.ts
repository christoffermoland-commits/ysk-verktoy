import { useSyncExternalStore } from 'react'

/** Sann når CSS-mediespørringen treffer, og oppdateres når vinduet endrer størrelse. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
