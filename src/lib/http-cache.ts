/** Cache-Control for public GET endpoints; private (authenticated) responses must never be shared. */
export function publicCacheHeaders(includePrivate: boolean, sMaxAge = 30, swr = 120): Record<string, string> {
  if (includePrivate) return { 'Cache-Control': 'private, no-store' }
  return {
    'Cache-Control': `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`,
    Vary: 'Cookie',
  }
}
