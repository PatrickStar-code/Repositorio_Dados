export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Normalizes a list of names (tags/technologies), removing blanks and
 * deduplicating by slug so Prisma join-table inserts never violate unique keys.
 */
export function normalizeUniqueNames(input: unknown): { name: string; slug: string }[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const result: { name: string; slug: string }[] = []
  for (const raw of input) {
    if (typeof raw !== 'string') continue
    const name = raw.trim()
    if (!name) continue
    const slug = slugify(name)
    if (!slug || seen.has(slug)) continue
    seen.add(slug)
    result.push({ name, slug })
  }
  return result
}
