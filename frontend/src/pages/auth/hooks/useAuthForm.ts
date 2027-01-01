import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { AuthFormChecks } from '../utils/authForm'

/**
 * Values, errors and submit handling for the signed-out forms. Checked here rather than by the
 * browser (noValidate), so errors show under the field in the app's style.
 * A checkbox's value is 'yes' when ticked and '' when not.
 * `checks` must be a constant defined outside the component.
 */
export function useAuthForm<Name extends string>(
  checks: AuthFormChecks<Name>,
  onValid: (values: Record<Name, string>) => void,
) {
  const names = Object.keys(checks) as Name[]
  const [values, setValues] = useState(
    () => Object.fromEntries(names.map((name) => [name, ''])) as Record<Name, string>,
  )
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({})

  /** Props that connect a field to the form. */
  const field = (name: Name) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const { type, checked } = event.target
      const value = type === 'checkbox' ? (checked ? 'yes' : '') : event.target.value
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: Partial<Record<Name, string>> = {}
    for (const name of names) nextErrors[name] = checks[name](values[name])
    setErrors(nextErrors)

    const firstInvalid = names.find((name) => nextErrors[name])
    if (!firstInvalid) {
      onValid(values)
      return
    }
    const control = event.currentTarget.elements.namedItem(firstInvalid)
    if (control instanceof HTMLElement) control.focus()
  }

  return { field, handleSubmit }
}
