import type { RouteMeta } from '../types/navigation'

export const ROUTES = {
  dashboard: { path: '/', title: 'Dashboard' },
  transactions: { path: '/transactions', title: 'Transactions' },
  addTransaction: { path: '/transactions/new', title: 'Add transaction' },
  budgets: { path: '/budgets', title: 'Budgets' },
  reports: { path: '/reports', title: 'Reports' },
  settings: { path: '/settings', title: 'Settings' },
  login: { path: '/login', title: 'Sign in' },
  signup: { path: '/signup', title: 'Create an account' },
  forgotPassword: { path: '/forgot-password', title: 'Forgot password' },
} as const satisfies Record<string, RouteMeta>

export type RouteKey = keyof typeof ROUTES

/** Signed-out screens, shown in AuthLayout without the side menu. */
export const AUTH_ROUTES: ReadonlySet<RouteKey> = new Set<RouteKey>(['login', 'signup', 'forgotPassword'])

export const APP_NAME = 'Budget Tracker'

/** Where unknown URLs are sent. */
export const FALLBACK_ROUTE: RouteKey = 'dashboard'
