export type SettingsSectionId = 'profile' | 'categories' | 'notifications' | 'security'

export type CategoryType = 'Expense' | 'Income'

/** One row of the Categories section. */
export interface SettingsCategory {
  name: string
  type: CategoryType
  /** Tailwind background class for the colour dot, such as "bg-chart-3". */
  dotClass: string
}

/** One toggle in the Notifications section. */
export interface NotificationSetting {
  id: string
  title: string
  description: string
  /** Whether the toggle starts on. */
  defaultOn: boolean
}

/** A colour a category can have, in the Add category dialog. */
export interface CategoryColour {
  id: string
  /** Read out by screen readers, such as "Purple". */
  label: string
  /** Tailwind background class, such as "bg-chart-5". */
  dotClass: string
  /** Tailwind ring colour for the chosen swatch, such as "ring-chart-5". */
  ringClass: string
}
