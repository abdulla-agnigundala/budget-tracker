import type { SelectOption } from '../components/ui/Select'

export const CURRENCY_OPTIONS: readonly SelectOption[] = [
  { value: 'INR', label: '₹ Indian rupee (INR)' },
  { value: 'USD', label: '$ US dollar (USD)' },
  { value: 'EUR', label: '€ Euro (EUR)' },
  { value: 'GBP', label: '£ British pound (GBP)' },
]

export const DEFAULT_CURRENCY = 'INR'
