/**
 * Router injection.
 *
 * The console this library was extracted from imports `Link`, `Outlet` and
 * `useLocation` from react-router-dom in its layout, sidebar and nav. A library
 * cannot: a consumer on TanStack Router, Next's App Router or plain anchors
 * would either be forced onto react-router or end up with two router instances
 * fighting over history. So the router is a PROP, not an import — nothing under
 * src/ may import a router, and tests/dependency-policy.test.ts fails the build
 * if one appears.
 *
 * The contract is two things:
 *   1. `LinkComponent` — anything that renders an anchor-like element from an
 *      `href`. react-router's Link takes `to`, so consumers adapt it (one line,
 *      see the README); TanStack Router and next/link are also `href`-shaped
 *      after a one-line adapter. Default is a plain <a>, which means a consumer
 *      with no router at all needs no provider.
 *   2. `activePath` — the current path, pushed IN by whoever owns routing
 *      (`useLocation().pathname`, `usePathname()`, `router.state.location.pathname`).
 *      The library never reads window.location: an SSR render and a
 *      MemoryRouter test would both be wrong, and a component that reads global
 *      history is not presentational.
 *
 * `isActive` is overridable because "is this nav item current" is a product
 * decision (exact match, prefix match, ignore search params). The default is
 * exact-or-descendant, which is what the console's sidebar does today.
 */
import * as React from "react"

/**
 * Props a LinkComponent must accept. A superset is fine; a subset is not.
 *
 * `ComponentPropsWithRef<"a">` and not `AnchorHTMLAttributes`: Radix's `asChild`
 * clones its child and attaches a ref, so every primitive that wraps a link
 * (`TooltipTrigger`, `SidebarMenuButton`, `Button asChild`) hands one down. A
 * contract without `ref` type-errors at exactly those call sites.
 */
export interface NavigationLinkProps extends Omit<React.ComponentPropsWithRef<"a">, "href"> {
  href: string
  children?: React.ReactNode
}

export type LinkComponent = React.ComponentType<NavigationLinkProps>

/**
 * `href` is the item's path; `activePath` is the current one, `undefined` when
 * the consumer has not provided it. Returns whether the item paints as current.
 */
export type IsActiveMatcher = (href: string, activePath: string | undefined) => boolean

export interface NavigationContextValue {
  LinkComponent: LinkComponent
  activePath: string | undefined
  isActive: IsActiveMatcher
}

/**
 * Exact match, or `activePath` is a descendant of `href`. The trailing-slash
 * test is what keeps `/users` from claiming `/users-archive` as a child.
 * `/` would otherwise match every path, so it is exact-only.
 */
export const defaultIsActive: IsActiveMatcher = (href, activePath) => {
  if (!activePath || !href) return false
  if (activePath === href) return true
  if (href === "/") return false
  return activePath.startsWith(href.endsWith("/") ? href : `${href}/`)
}

/** Renders a real anchor. The zero-configuration fallback. */
const AnchorLink: LinkComponent = ({ href, children, ref, ...props }) => (
  <a href={href} ref={ref} {...props}>
    {children}
  </a>
)

const NavigationContext = React.createContext<NavigationContextValue>({
  LinkComponent: AnchorLink,
  activePath: undefined,
  isActive: defaultIsActive,
})

export interface NavigationProviderProps {
  /** Router link adapter. Defaults to a plain <a href>. */
  LinkComponent?: LinkComponent
  /** Current path, from the consumer's router. */
  activePath?: string
  /** Override the "is this item current" rule. */
  isActive?: IsActiveMatcher
  children?: React.ReactNode
}

export function NavigationProvider({
  LinkComponent = AnchorLink,
  activePath,
  isActive = defaultIsActive,
  children,
}: NavigationProviderProps) {
  const value = React.useMemo<NavigationContextValue>(
    () => ({ LinkComponent, activePath, isActive }),
    [LinkComponent, activePath, isActive],
  )

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

export function useNavigation(): NavigationContextValue {
  return React.useContext(NavigationContext)
}

/** True when `href` is the current route under the active matcher. */
export function useIsActive(href: string): boolean {
  const { activePath, isActive } = useNavigation()
  return isActive(href, activePath)
}

/**
 * The injected link. Every navigating element in this library goes through here
 * (or through a primitive's `asChild` with this inside it) so exactly one place
 * knows how a route is turned into markup.
 */
export const NavigationLink: LinkComponent = (props) => {
  const { LinkComponent } = useNavigation()
  return <LinkComponent {...props} />
}
