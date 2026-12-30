import type { CategoryColor } from '../../types/category'

export type SettingsSectionId = 'profile' | 'categories' | 'alerts' | 'notifications' | 'security'

/** One toggle in the Notifications section. */
export interface NotificationSetting {
  id: string
  title: string
  description: string
  /** Whether the toggle starts on. */
  defaultOn: boolean
}

/** A colour a category can have, in the category dialog. */
export interface CategoryColour {
  id: CategoryColor
  /** Read out by screen readers, such as "Purple". */
  label: string
  /** Tailwind background class, such as "bg-chart-5". */
  dotClass: string
  /** Tailwind ring colour for the chosen swatch, such as "ring-chart-5". */
  ringClass: string
}
