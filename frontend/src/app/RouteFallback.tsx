import { PageLoader } from '../components/ui/PageLoader'
import type { RouteKey } from '../constants/routes'
import { BudgetsPageLoading } from '../pages/budgets/components/BudgetsLoading'
import { DashboardPageLoading } from '../pages/dashboard/components/DashboardLoading'
import { ReportsPageLoading } from '../pages/reports/components/ReportsLoading'
import { TransactionsPageLoading } from '../pages/transactions/components/TransactionsTableSkeleton'

interface RouteFallbackProps {
  routeKey: RouteKey
}

/**
 * Shown while a page's code downloads. Pages that then fetch data get the same skeleton they show
 * while that data loads, so a refresh shows one loader instead of two in a row. Pages with nothing
 * to fetch first keep the generic loader.
 */
export function RouteFallback({ routeKey }: RouteFallbackProps) {
  switch (routeKey) {
    case 'dashboard':
      return <DashboardPageLoading />
    case 'transactions':
      return <TransactionsPageLoading />
    case 'budgets':
      return <BudgetsPageLoading />
    case 'reports':
      return <ReportsPageLoading />
    case 'addTransaction':
    case 'settings':
    case 'login':
    case 'signup':
    case 'forgotPassword':
      return <PageLoader />
  }
}
