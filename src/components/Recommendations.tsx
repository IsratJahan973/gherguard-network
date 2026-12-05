import type { ReactNode } from 'react'
import { Compass } from 'lucide-react'

export function Recommendations({ children }: { children: ReactNode }) {
  return (
    <aside className="recommendation" aria-label="GherGuard Recommendations">
      <div className="disclosure-label"><Compass size={18} aria-hidden="true" /><strong>GherGuard Recommendations</strong></div>
      {children}
    </aside>
  )
}
