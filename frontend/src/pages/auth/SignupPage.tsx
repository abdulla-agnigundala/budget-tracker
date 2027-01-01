import { useId, useState } from 'react'
import { AlertCircleIcon } from '../../components/icons'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { Field } from '../../components/ui/Field'
import { Select } from '../../components/ui/Select'
import { CURRENCY_OPTIONS, DEFAULT_CURRENCY } from '../../constants/currencies'
import { ROUTES } from '../../constants/routes'
import { EmailField, TextField } from './components/AuthFields'
import { AuthHeading, AuthLink, AuthTextButton, FormNotice, GoogleOption } from './components/AuthParts'
import { PasswordStrength } from './components/PasswordStrength'
import { useAuthForm } from './hooks/useAuthForm'
import { checkEmail, checkName, checkNewPassword, checkTerms } from './utils/authForm'

const CHECKS = { name: checkName, email: checkEmail, password: checkNewPassword, terms: checkTerms }

/** Create an account. UI only: the API has no accounts yet, so a valid form says so. */
export default function SignupPage() {
  const termsErrorId = useId()
  const [notice, setNotice] = useState<string | null>(null)
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY)
  const { field, handleSubmit } = useAuthForm(CHECKS, () => setNotice('Creating an account isn’t available yet.'))
  const password = field('password')
  const terms = field('terms')

  return (
    <>
      <AuthHeading
        title="Create your account"
        description={
          <>
            Already have one?{' '}
            <AuthLink to={ROUTES.login.path} className="font-semibold">
              Sign in
            </AuthLink>
          </>
        }
      />
      <FormNotice message={notice} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField {...field('name')} label="Full name" name="name" autoComplete="name" placeholder="Your name" />
        <EmailField {...field('email')} />
        <TextField
          {...password}
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint={<PasswordStrength password={password.value} />}
        />
        <Field label="Currency">
          {(id, labelId) => (
            <Select
              id={id}
              labelledBy={labelId}
              options={CURRENCY_OPTIONS}
              value={currency}
              onValueChange={setCurrency}
              className="[&>button]:min-h-12"
            />
          )}
        </Field>
        <div className="my-1">
          <Checkbox
            name="terms"
            checked={terms.value !== ''}
            onChange={terms.onChange}
            aria-required
            aria-invalid={terms.error ? true : undefined}
            aria-describedby={terms.error ? termsErrorId : undefined}
            label={
              <>
                I agree to the{' '}
                <AuthTextButton onClick={() => setNotice('The Terms aren’t available yet.')}>Terms</AuthTextButton> and{' '}
                <AuthTextButton onClick={() => setNotice('The Privacy Policy isn’t available yet.')}>
                  Privacy Policy
                </AuthTextButton>
              </>
            }
          />
          {terms.error && (
            <p id={termsErrorId} className="mt-1.5 flex items-start gap-1.5 text-helper font-medium text-danger-text">
              <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
              {terms.error}
            </p>
          )}
        </div>
        <Button type="submit" className="min-h-12 w-full">
          Create account
        </Button>
      </form>
      <GoogleOption label="Sign up with Google" onClick={() => setNotice('Google sign-up isn’t available yet.')} />
    </>
  )
}
