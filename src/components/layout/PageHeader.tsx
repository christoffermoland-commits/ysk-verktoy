import type { LucideIcon } from 'lucide-react'
import { navItems } from '../../data/navigation'

interface Props {
  /** Verktøyets sti i navigasjonen – gir ikon, farge og standardtittel */
  path: string
  subtitle: string
  /** Overstyrer tittelen fra navigasjonen (f.eks. for undersider) */
  title?: string
  /** Overstyrer ikonet fra navigasjonen */
  icon?: LucideIcon
}

export default function PageHeader({ path, subtitle, title, icon }: Props) {
  const item = navItems.find((n) => n.path === path)
  const Icon = icon ?? item?.icon

  return (
    <div className="flex items-center gap-4">
      {Icon && (
        <div className={`w-12 h-12 flex-shrink-0 rounded-xl ${item?.color ?? 'bg-accent/10'} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${item?.colorText ?? 'text-accent'}`} />
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title ?? item?.label}</h1>
        <p className="text-sm text-text-secondary">{subtitle}</p>
      </div>
    </div>
  )
}
