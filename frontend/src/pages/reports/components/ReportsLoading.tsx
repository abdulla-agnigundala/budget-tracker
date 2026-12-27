import { PageContainer } from '../../../components/layout/PageContainer'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Skeleton } from '../../../components/ui/Skeleton'
import { ROUTES } from '../../../constants/routes'
import { todayIsoDate } from '../../../lib/date'
import { DEFAULT_REPORT_PERIOD } from '../constants'
import { formatReportRange } from '../utils/report'
import { IncomeExpenseChartLoading } from './IncomeExpenseChartLoading'
import { ReportTableLoading } from './ReportTableLoading'
import { SpendingDonutLoading } from './SpendingDonutLoading'
import { ReportSummaryCardsLoading } from './ReportSummaryCardsLoading'

/** Placeholder for the whole report while transactions load, laid out like the real thing. */
export function ReportsLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading your report…</span>

      <ReportSummaryCardsLoading />

      <div aria-hidden="true" className="grid gap-5 desktop:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <IncomeExpenseChartLoading announce={false} />
        <SpendingDonutLoading announce={false} />
      </div>

      <div aria-hidden="true">
        <ReportTableLoading announce={false} />
      </div>
    </div>
  )
}

/** Placeholder for the header's period switch and Download PDF button. */
export function ReportsActionsLoading() {
  return (
    <div aria-hidden="true" className="flex gap-3 animate-pulse motion-reduce:animate-none">
      <Skeleton shape="control" className="h-12 w-80 max-w-[60vw]" />
      <Skeleton shape="control" className="h-12 w-40" />
    </div>
  )
}

/**
 * The Reports page as it first appears while its data loads. Also shown while the page's code
 * downloads, so a refresh shows one loader.
 */
export function ReportsPageLoading() {
  return (
    <PageContainer width="wide">
      <PageHeader
        title={ROUTES.reports.title}
        subtitle={formatReportRange(DEFAULT_REPORT_PERIOD, todayIsoDate())}
        actions={<ReportsActionsLoading />}
      />
      <div aria-busy="true">
        <ReportsLoading />
      </div>
    </PageContainer>
  )
}
