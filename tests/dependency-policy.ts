/**
 * The dependency policy matcher. The list itself lives in
 * ../dependency-policy.json so eslint.config.js and this module cannot drift.
 *
 * @maintainerd/maintainerd-ui is a UI library. It renders; it does not fetch, store,
 * navigate or sanitise. Each ban is a class of dependency that, once it appears
 * in one component, forces every consuming service to adopt it:
 *
 *  - state containers  a library-owned store fights the app's own store
 *  - data fetching     a library that fetches decides the app's cache strategy
 *  - routers           two router instances race over window.history; the
 *                      alternative is injection, see src/navigation/
 *  - service clients   a primitive that knows an API is not a primitive
 *  - one-off runtime   sanitising, QR encoding etc. belong to a feature
 *
 * react-hook-form is the single sanctioned exception, confined to
 * `optionalPeerAllowedPrefix`.
 */
import policy from "../dependency-policy.json"

export const BANNED_PACKAGES: readonly string[] = policy.banned
export const BANNED_SCOPE_PREFIXES: readonly string[] = policy.bannedScopePrefixes
export const ALLOWED_SELF: string = policy.allowedSelf
export const OPTIONAL_PEER: string = policy.optionalPeer
export const ALLOWED_RHF_PREFIX: string = policy.optionalPeerAllowedPrefix

/** True when `specifier` names a banned package or one of its subpaths. */
export function isBanned(specifier: string): boolean {
  if (specifier === ALLOWED_SELF || specifier.startsWith(`${ALLOWED_SELF}/`)) {
    return false
  }
  if (BANNED_SCOPE_PREFIXES.some((prefix) => specifier.startsWith(prefix))) {
    return true
  }
  return BANNED_PACKAGES.some(
    (banned) => specifier === banned || specifier.startsWith(`${banned}/`),
  )
}
