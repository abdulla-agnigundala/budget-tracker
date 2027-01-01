import { useState, type ComponentProps, type ReactNode } from 'react'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { cn } from '../../../lib/cn'

interface AuthFieldProps extends Omit<ComponentProps<'input'>, 'id'> {
  label: string
  error?: string
  hint?: ReactNode
  labelAction?: ReactNode
}

export function TextField({ label, error, hint, labelAction, className, ...rest }: AuthFieldProps) {
  return (
    <Field label={label} error={error} hint={hint} labelAction={labelAction}>
      {(id, _labelId, describedBy) => (
        <Input
          id={id}
          aria-required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn('min-h-12', className)}
          {...rest}
        />
      )}
    </Field>
  )
}

export function EmailField(props: Omit<AuthFieldProps, 'label' | 'type' | 'name'>) {
  return (
    <TextField
      label="Email"
      name="email"
      type="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="you@example.com"
      {...props}
    />
  )
}

/** A password box with a Show/Hide button inside it. */
export function PasswordField({ error, hint, labelAction, ...rest }: Omit<AuthFieldProps, 'label' | 'type' | 'name'>) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Field label="Password" error={error} hint={hint} labelAction={labelAction}>
      {(id, _labelId, describedBy) => (
        <div className="relative">
          <Input
            id={id}
            name="password"
            type={isVisible ? 'text' : 'password'}
            autoCapitalize="none"
            spellCheck={false}
            aria-required
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="min-h-12 pr-18"
            {...rest}
          />
          <button
            type="button"
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            aria-controls={id}
            onClick={() => setIsVisible((visible) => !visible)}
            className="absolute inset-y-1 right-1 rounded-nav px-3 text-helper font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            {isVisible ? 'Hide' : 'Show'}
          </button>
        </div>
      )}
    </Field>
  )
}
