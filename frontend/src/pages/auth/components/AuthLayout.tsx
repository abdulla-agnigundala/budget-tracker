import type { ReactNode } from 'react'
import { CheckIcon, WalletIcon } from '../../../components/icons'
import { APP_NAME } from '../../../constants/routes'
import { cn } from '../../../lib/cn'

const HIGHLIGHTS = [
  'Log expenses in seconds, or scan a receipt',
  'Set monthly limits and get warned at 80%',
  'See reports and export them any time',
] as const

const SETUP_STEPS = ['Create your account', 'Add your monthly income', 'Log your first expense'] as const

/** The app's logo and name. Not a link, unlike AppLogo: there is nowhere to go before signing in. */
function AuthBrand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-control',
          inverse ? 'bg-white text-primary' : 'bg-primary text-white',
        )}
      >
        <WalletIcon className="size-5" strokeWidth={2} />
      </span>
      <span className={cn('font-display text-xl font-bold tracking-[-0.02em] whitespace-nowrap', inverse ? 'text-white' : 'text-ink')}>
        {APP_NAME}
      </span>
    </div>
  )
}

function WelcomeList() {
  return (
    <ul className="mt-7 flex flex-col gap-3.5">
      {HIGHLIGHTS.map((highlight) => (
        <li key={highlight} className="flex items-start gap-3 text-base text-primary-tint">
          <CheckIcon className="mt-0.5 size-5 shrink-0 text-chart-income" strokeWidth={2} />
          {highlight}
        </li>
      ))}
    </ul>
  )
}

/** What getting started involves. Creating the account is always the current step here. */
function SetupSteps() {
  return (
    <ol className="mt-7 flex flex-col gap-4">
      {SETUP_STEPS.map((step, index) => (
        <li
          key={step}
          aria-current={index === 0 ? 'step' : undefined}
          className="flex items-center gap-3.5 text-base text-primary-tint"
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full font-bold',
              index === 0 ? 'bg-white text-primary' : 'border-[1.5px] border-chart-income text-white',
            )}
          >
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  )
}

const PANELS = {
  welcome: {
    title: 'Know where every rupee goes.',
    Content: WelcomeList,
    footnote: 'Your data is encrypted and never sold.',
    formClass: 'max-w-[400px]',
  },
  setup: {
    title: 'Set up in 2 minutes.',
    Content: SetupSteps,
    footnote: 'Free to use. No card needed.',
    formClass: 'max-w-[420px]',
  },
} as const

interface AuthLayoutProps {
  /** What the brand panel says: "setup" for creating an account, "welcome" for the rest. */
  panel: keyof typeof PANELS
  children: ReactNode
}

/**
 * Shell for the signed-out screens, used instead of AppLayout: a brand panel beside the form.
 * On smaller screens the panel is dropped and the logo sits above the form.
 */
export function AuthLayout({ panel, children }: AuthLayoutProps) {
  const { title, Content, footnote, formClass } = PANELS[panel]

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="hidden w-[48.6%] shrink-0 flex-col justify-between gap-12 bg-primary px-16 py-14 text-white lg:flex">
        <AuthBrand inverse />
        <div>
          <p className="max-w-[480px] font-display text-[2.5rem] leading-[1.15] font-bold tracking-[-0.02em]">
            {title}
          </p>
          <Content />
        </div>
        <p className="text-helper text-primary-tint/85">{footnote}</p>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col items-center px-5 py-10 sm:justify-center">
        <div className={cn('w-full', formClass)}>
          <div className="mb-10 lg:hidden">
            <AuthBrand />
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
