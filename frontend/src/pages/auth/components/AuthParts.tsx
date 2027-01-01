import { useEffect, useRef, type ReactNode } from 'react'
import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../lib/cn'
import { Link } from '../../../router/Link'

export function AuthHeading({ title, description }: { title: string; description: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-[1.875rem] leading-tight font-bold text-ink">{title}</h1>
      <p className="mt-1.5 text-body text-ink-muted">{description}</p>
    </header>
  )
}

const LINK_CLASSES =
  'rounded-sm text-primary underline underline-offset-2 hover:text-primary-hover ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

interface AuthLinkProps {
  to: string
  className?: string
  children: ReactNode
}

export function AuthLink({ to, className, children }: AuthLinkProps) {
  return (
    <Link to={to} className={cn(LINK_CLASSES, className)}>
      {children}
    </Link>
  )
}

/** Looks like AuthLink, for a page that doesn't exist yet. */
export function AuthTextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn(LINK_CLASSES, 'cursor-pointer')}>
      {children}
    </button>
  )
}

/** The line under a form that leads to another signed-out screen. */
export function AuthFooter({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-center text-[0.875rem] leading-6 text-ink-secondary">{children}</p>
}

/** "or" and the Google button, below the email form. */
export function GoogleOption({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-helper leading-6 text-ink-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>
      <Button variant="secondary" className="min-h-12 w-full" onClick={onClick}>
        {label}
      </Button>
    </>
  )
}

export interface Notice {
  /** "error" when sending the form failed, "info" for anything else. */
  tone: 'info' | 'error'
  message: string
}

/** A message about the whole form, read out and scrolled into view when it appears. */
export function FormNotice({ notice }: { notice: Notice | null }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (notice) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [notice])

  return (
    <div ref={ref} role="status">
      {notice && (
        <p
          className={cn(
            'mb-5 flex items-start gap-2 rounded-control px-3.5 py-3 text-helper',
            notice.tone === 'error' ? 'bg-danger-bg text-danger-text' : 'bg-warning-bg text-warning-text',
          )}
        >
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          {notice.message}
        </p>
      )}
    </div>
  )
}
