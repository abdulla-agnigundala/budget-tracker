/**
 * What is wrong with a category's name, or null if it is fine. Names match ignoring case and
 * surrounding spaces, the same rule the API uses when it refuses a duplicate (409).
 */
// When editing, leave the category's own name out of existingNames: it may keep it.
export function validateCategoryName(name: string, existingNames: readonly string[]): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'Enter a name.'
  const duplicate = existingNames.find((existing) => existing.trim().toLowerCase() === trimmed.toLowerCase())
  if (duplicate) return `You already have a category named ${duplicate}.`
  return null
}
