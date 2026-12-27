import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card'

/** The "Set a budget" card's surface and heading, around either the form or its skeleton. */
export function SetBudgetCardFrame({ children }: { children: ReactNode }) {
  return (
    <Card clip={false} className="p-5 tablet:p-6">
      <h2 className="font-display text-section font-semibold text-ink">Set a budget</h2>
      <p className="mt-1 text-[0.875rem] leading-5 text-ink-muted">Get alerted before you overspend.</p>
      {children}
    </Card>
  )
}
