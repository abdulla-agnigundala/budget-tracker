import type { SelectOption } from '../../components/ui/Select'
import type { CategoryColor, CategoryType } from '../../types/category'
import type { CategoryColour, NotificationSetting, SettingsSectionId } from './types'

/**
 * Categories are loaded, added, edited and deleted through the API, and alert levels are
 * loaded, added, deleted and made the default. The profile, notifications and security sections are still UI only: these values stand in until the backend supports them.
 */

/** The sections in the side menu, in page order. */
export const SETTINGS_SECTIONS: readonly { id: SettingsSectionId; label: string }[] = [
  { id: 'profile', label: 'Profile & preferences' },
  { id: 'categories', label: 'Categories' },
  { id: 'alerts', label: 'Alert levels' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Security & data' },
]

export const CURRENCY_OPTIONS: readonly SelectOption[] = [
  { value: 'INR', label: '₹ Indian rupee (INR)' },
  { value: 'USD', label: '$ US dollar (USD)' },
  { value: 'EUR', label: '€ Euro (EUR)' },
  { value: 'GBP', label: '£ British pound (GBP)' },
]

export const NOTIFICATION_SETTINGS: readonly NotificationSetting[] = [
  {
    id: 'budget-alerts',
    title: 'Budget alerts',
    description: 'When a category reaches 80% and when it goes over',
    defaultOn: true,
  },
  { id: 'bill-reminders', title: 'Bill reminders', description: '3 days before a recurring payment is due', defaultOn: true },
  { id: 'weekly-summary', title: 'Weekly summary email', description: 'Every Monday morning', defaultOn: false },
  {
    id: 'large-transaction',
    title: 'Large transaction alert',
    description: 'Any single expense above ₹5,000',
    defaultOn: true,
  },
]

/** Alert levels shown until the section uses the API: whole percentages of a budget's limit, lowest first. */
export const INITIAL_ALERT_PERCENTS: readonly number[] = [80, 90, 100]

/** The level that starts as the default; one of INITIAL_ALERT_PERCENTS. */
export const DEFAULT_ALERT_PERCENT = 80

export const CATEGORY_TYPE_OPTIONS: readonly SelectOption<CategoryType>[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
]

/**
 * Colours a category can have; the ids match the API's (backend models.py CategoryColor).
 * `dotClass` and `ringClass` are full Tailwind classes so the build keeps them.
 */
export const CATEGORY_COLOURS: readonly CategoryColour[] = [
  { id: 'teal-dark', label: 'Dark teal', dotClass: 'bg-primary', ringClass: 'ring-primary' },
  { id: 'teal', label: 'Teal', dotClass: 'bg-chart-1', ringClass: 'ring-chart-1' },
  { id: 'mint', label: 'Mint', dotClass: 'bg-chart-income', ringClass: 'ring-chart-income' },
  { id: 'rust', label: 'Rust', dotClass: 'bg-warning', ringClass: 'ring-warning' },
  { id: 'orange', label: 'Orange', dotClass: 'bg-chart-2', ringClass: 'ring-chart-2' },
  { id: 'purple', label: 'Purple', dotClass: 'bg-chart-5', ringClass: 'ring-chart-5' },
  { id: 'blue', label: 'Blue', dotClass: 'bg-chart-3', ringClass: 'ring-chart-3' },
  { id: 'slate', label: 'Slate', dotClass: 'bg-ink-muted', ringClass: 'ring-ink-muted' },
]

const FALLBACK_COLOUR = CATEGORY_COLOURS[CATEGORY_COLOURS.length - 1]

/** The colour for an id from the API, or slate for one this build doesn't know. */
export function getCategoryColour(id: CategoryColor): CategoryColour {
  return CATEGORY_COLOURS.find((colour) => colour.id === id) ?? FALLBACK_COLOUR
}
