/** Whether a category is for money going out or coming in, spelled like a transaction's type. */
export type CategoryType = 'expense' | 'income'

/** Colour ids a category can have (backend models.py CategoryColor). */
export type CategoryColor = 'teal-dark' | 'teal' | 'mint' | 'rust' | 'orange' | 'purple' | 'blue' | 'slate'

/** A category exactly as the API sends it. */
export interface CategoryDto {
  id: string
  name: string
  type: CategoryType
  color: CategoryColor
}

/** A category as the frontend uses it. */
export interface Category {
  id: string
  name: string
  type: CategoryType
  color: CategoryColor
}

/**
 * Body of POST /category: a category before the server gives it an id. Type and colour are
 * optional; the API uses "expense" and "slate" when they are left out.
 */
export interface NewCategoryDto {
  name: string
  type?: CategoryType
  color?: CategoryColor
}
