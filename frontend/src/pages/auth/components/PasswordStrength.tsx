import { cn } from '../../../lib/cn'
import { getPasswordScore, MAX_PASSWORD_SCORE } from '../utils/authForm'

const LEVELS = [
  { label: '', barClass: '' },
  { label: 'Weak', barClass: 'bg-danger' },
  { label: 'Fair', barClass: 'bg-warning' },
  { label: 'Good', barClass: 'bg-chart-1' },
  { label: 'Strong', barClass: 'bg-primary' },
] as const

/** Four bars that fill as the password gets stronger, over the rule it must meet. Goes in a Field's hint. */
export function PasswordStrength({ password }: { password: string }) {
  const score = getPasswordScore(password)
  const level = LEVELS[score]

  // Spans, because a Field's hint is a paragraph.
  return (
    <>
      <span aria-hidden="true" className="mt-2 mb-1.5 flex gap-1.5">
        {Array.from({ length: MAX_PASSWORD_SCORE }, (_, index) => (
          <span
            key={index}
            className={cn('h-[5px] flex-1 rounded-full transition-colors', index < score ? level.barClass : 'bg-track')}
          />
        ))}
      </span>
      <span className="flex justify-between gap-3">
        <span>Use 8+ characters with a number and a symbol.</span>
        <span role="status" className="font-medium text-ink-secondary">
          {level.label && <span className="sr-only">Password strength: </span>}
          {level.label}
        </span>
      </span>
    </>
  )
}
