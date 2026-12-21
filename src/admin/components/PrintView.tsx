import type { ReactNode } from 'react'
import { proposal } from '@/content/es/budget'

/** Documento imprimible con barra para volver o imprimir (la barra no se imprime). */
export function PrintView({ onBack, children }: { readonly onBack: () => void; readonly children: ReactNode }) {
  return (
    <div className="grid gap-6">
      <div className="no-print glass glass--quiet flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          ← {proposal.back}
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-caption text-ink-muted">{proposal.printHint}</span>
          <button type="button" className="btn" onClick={() => window.print()}>
            {proposal.print}
          </button>
        </div>
      </div>
      {children}
    </div>
  )
}
