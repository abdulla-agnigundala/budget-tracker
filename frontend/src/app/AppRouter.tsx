import { Suspense, useEffect } from 'react'
import { AppLayout } from '../components/layout/AppLayout'
import { PageLoader } from '../components/ui/PageLoader'
import { APP_NAME, AUTH_ROUTES, FALLBACK_ROUTE, ROUTES, type RouteKey } from '../constants/routes'
import { AuthLayout } from '../pages/auth/components/AuthLayout'
import { navigate, usePathname } from '../router/history'
import { RouteFallback } from './RouteFallback'
import { RouteOutlet } from './RouteOutlet'

const ROUTE_KEYS = Object.keys(ROUTES) as RouteKey[]

function findRouteKey(pathname: string): RouteKey | undefined {
  return ROUTE_KEYS.find((key) => ROUTES[key].path === pathname)
}

export function AppRouter() {
  const pathname = usePathname()
  const routeKey = findRouteKey(pathname)

  useEffect(() => {
    if (!routeKey) {
      navigate(ROUTES[FALLBACK_ROUTE].path, { replace: true })
      return
    }
    document.title = `${ROUTES[routeKey].title} · ${APP_NAME}`
  }, [routeKey])

  // Keyed by route so a page that is still loading never shows the previous page.
  // The fallback matches the page's own loading skeleton, so there's no switch between two loaders.
  const page = (
    <Suspense key={routeKey} fallback={routeKey ? <RouteFallback routeKey={routeKey} /> : <PageLoader />}>
      {routeKey ? <RouteOutlet routeKey={routeKey} /> : <PageLoader />}
    </Suspense>
  )

  if (routeKey && AUTH_ROUTES.has(routeKey)) {
    return <AuthLayout panel={routeKey === 'signup' ? 'setup' : 'welcome'}>{page}</AuthLayout>
  }
  return <AppLayout activePath={pathname}>{page}</AppLayout>
}
