import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { AuthFormChecks } from '../utils/authForm'

/**
 * Values, errors and submit handling for the signed-out forms. Checked here rather than by the
 * browser (noValidate), so errors show under the field in the app's style.
 * A checkbox's value is 'yes' when ticked and '' when not.
 * Give the form `formRef`, and call `submit` from its onSubmit. `checks` must be a constant defined outside the component.
 */
export function useAuthForm<Name extends string>(checks: AuthFormChecks<Name>) {
  const formRef = useRef<HTMLFormElement>(null)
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

  const focusField = (name: Name) => {
    const control = formRef.current?.elements.namedItem(name)
    if (control instanceof HTMLElement) control.focus()
  }

  /** Shows a problem the API found with one field, and moves the cursor there. */
  const showFieldError = (name: Name, message: string) => {
    setErrors((current) => ({ ...current, [name]: message }))
    focusField(name)
  }

  /** Checks every field on submit, then calls `onValid` or moves the cursor to the first problem. */
  const submit = (
    event: FormEvent<HTMLFormElement>,
    onValid: (values: Record<Name, string>) => void | Promise<void>,
  ) => {
    event.preventDefault()
    const nextErrors: Partial<Record<Name, string>> = {}
    for (const name of names) nextErrors[name] = checks[name](values[name])
    setErrors(nextErrors)

    const firstInvalid = names.find((name) => nextErrors[name])
    if (firstInvalid) focusField(firstInvalid)
    else void onValid(values)
  }

  return { formRef, field, showFieldError, submit }
}
