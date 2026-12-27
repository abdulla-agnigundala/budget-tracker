import type { SelectOption } from '../../components/ui/Select'
import type { CategoryColour, CategoryType, NotificationSetting, SettingsCategory, SettingsSectionId } from './types'

/**
 * The Settings screen is UI only for now: nothing here is saved or sent to the API.
 * These values stand in until the backend supports profiles, category types and notifications.
 */

/** The sections in the side menu, in page order. */
export const SETTINGS_SECTIONS: readonly { id: SettingsSectionId; label: string }[] = [
  { id: 'profile', label: 'Profile & preferences' },
  { id: 'categories', label: 'Categories' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Security & data' },
]

export const CURRENCY_OPTIONS: readonly SelectOption[] = [
  { value: 'INR', label: '₹ Indian rupee (INR)' },
  { value: 'USD', label: '$ US dollar (USD)' },
  { value: 'EUR', label: '€ Euro (EUR)' },
  { value: 'GBP', label: '£ British pound (GBP)' },
]

/** `dotClass` is a full Tailwind class so the build keeps it. */
export const SETTINGS_CATEGORIES: readonly SettingsCategory[] = [
  { name: 'Rent', type: 'Expense', dotClass: 'bg-primary' },
  { name: 'Food & groceries', type: 'Expense', dotClass: 'bg-chart-1' },
  { name: 'Shopping', type: 'Expense', dotClass: 'bg-warning' },
  { name: 'Transport', type: 'Expense', dotClass: 'bg-chart-2' },
  { name: 'Pets', type: 'Expense', dotClass: 'bg-chart-5' },
  { name: 'Utilities', type: 'Expense', dotClass: 'bg-chart-3' },
  { name: 'Entertainment', type: 'Expense', dotClass: 'bg-ink-muted' },
  { name: 'Health', type: 'Expense', dotClass: 'bg-chart-1' },
  { name: 'Other', type: 'Expense', dotClass: 'bg-chart-other' },
  { name: 'Salary', type: 'Income', dotClass: 'bg-chart-income' },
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

export const CATEGORY_TYPE_OPTIONS: readonly SelectOption<CategoryType>[] = [
  { value: 'Expense', label: 'Expense' },
  { value: 'Income', label: 'Income' },
]

/**
 * Colours a new category can have, from the same palette as the dots above. `dotClass` and
 * `ringClass` are full Tailwind classes so the build keeps them.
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
