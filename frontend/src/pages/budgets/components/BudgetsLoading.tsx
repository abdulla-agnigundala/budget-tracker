import { PageContainer } from '../../../components/layout/PageContainer'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Skeleton } from '../../../components/ui/Skeleton'
import { ROUTES } from '../../../constants/routes'
import { todayIsoDate } from '../../../lib/date'
import { formatMonthYear } from '../../../lib/format'
import { SKELETON_BUDGET_COUNT } from '../constants'
import { SetBudgetCardFrame } from './SetBudgetCardFrame'

/** Varied widths so the placeholder cards don't look stamped out. Tailwind needs whole class names. */
const CARD_TITLE_WIDTHS = ['w-[45%]', 'w-[60%]', 'w-[40%]', 'w-1/2', 'w-[42%]', 'w-[55%]']
const CARD_VALUE_WIDTHS = ['w-[65%]', 'w-[55%]', 'w-[60%]', 'w-[58%]', 'w-[62%]', 'w-1/2']
const CARD_FOOT_WIDTHS = ['w-[40%]', 'w-[45%]', 'w-[35%]', 'w-[42%]', 'w-[38%]', 'w-[44%]']
/** Label widths for the "Set a budget" fields. */
const FIELD_LABEL_WIDTHS = ['w-[24%]', 'w-[37%]', 'w-[19%]', 'w-[27%]']

const PULSE = 'animate-pulse motion-reduce:animate-none'

/** Placeholder for the dark totals strip (budgeted, spent, left and overall progress). */
export function BudgetSummarySkeleton() {
  return (
    <div role="status" className="rounded-card bg-strip px-5 py-6 tablet:px-6">
      <span className="sr-only">Loading budgets…</span>
      <div className={`flex flex-col gap-6 desktop:flex-row desktop:items-center desktop:gap-10 ${PULSE}`}>
        <div className="grid grid-cols-3 gap-6 desktop:flex desktop:gap-10">
          {['w-20', 'w-12', 'w-16'].map((labelWidth, index) => (
            <div key={labelWidth + index} className="flex flex-col gap-3">
              <Skeleton tone="dark" className={`h-3 ${labelWidth}`} />
              <Skeleton tone="dark" shape="control" className="h-7 w-full max-w-28 desktop:w-28" />
            </div>
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-3.5">
          <div className="flex justify-between">
            <Skeleton tone="dark" className="h-3 w-18" />
            <Skeleton tone="dark" className="h-3 w-20" />
          </div>
          <Skeleton tone="dark" className="h-2.5 w-full" />
        </div>
      </div>
    </div>
  )
}

/** Placeholder budget cards, three to a row on wide screens. */
export function BudgetCardsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4 tablet:grid-cols-2 min-[1440px]:grid-cols-3 desktop:content-start">
      {Array.from({ length: SKELETON_BUDGET_COUNT }, (_, index) => (
        // Three are enough to read as "loading" on a phone, without pushing the form far down.
        <Card key={index} className={index >= 3 ? 'hidden p-5 tablet:block' : 'p-5'}>
          <div className={`flex flex-col ${PULSE}`}>
            <div className="flex items-center justify-between gap-4">
              <Skeleton className={`h-3.5 ${CARD_TITLE_WIDTHS[index]}`} />
              <Skeleton className="h-5 w-[34%]" />
            </div>
            <Skeleton shape="control" className={`mt-5 h-6 ${CARD_VALUE_WIDTHS[index]}`} />
            <Skeleton className="mt-5 h-2 w-full" />
            <Skeleton className={`mt-4 h-3 ${CARD_FOOT_WIDTHS[index]}`} />
          </div>
        </Card>
      ))}
    </div>
  )
}

/** Placeholder fields for the "Set a budget" form while the page's data loads. */
export function SetBudgetFieldsSkeleton() {
  return (
    <div aria-hidden="true" className={`mt-5 flex flex-col gap-5 ${PULSE}`}>
      {FIELD_LABEL_WIDTHS.map((width) => (
        <div key={width} className="flex flex-col gap-2.5">
          <Skeleton className={`h-3 ${width}`} />
          <Skeleton shape="control" className="h-11 w-full" />
        </div>
      ))}
      <Skeleton shape="control" className="mt-1 h-11 w-full" />
    </div>
  )
}

/**
 * The Budgets page as it first appears while budgets and transactions load. Also shown while the
 * page's code downloads, so a refresh shows one loader.
 */
export function BudgetsPageLoading() {
  return (
    <PageContainer width="wide">
      <PageHeader title={ROUTES.budgets.title} subtitle={`Spending limits per category · ${formatMonthYear(todayIsoDate())}`} />
      <BudgetSummarySkeleton />
      <div aria-busy="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1fr)_22rem] desktop:items-start">
        <BudgetCardsSkeleton />
        <SetBudgetCardFrame>
          <SetBudgetFieldsSkeleton />
        </SetBudgetCardFrame>
      </div>
    </PageContainer>
  )
}
