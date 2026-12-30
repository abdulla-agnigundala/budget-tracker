import { parseAlertPercent } from '../../budgets/utils/budgetForm'

/** The typed alert level as a number, or what is wrong with it. */
export function validateAlertPercent(
  text: string,
  existingPercents: readonly number[],
): { percent: number } | { error: string } {
  const percent = parseAlertPercent(text)
  if (percent === null) return { error: 'Enter a whole number from 1 to 100.' }
  if (existingPercents.includes(percent)) return { error: `${percent}% is already in the list.` }
  return { percent }
}
