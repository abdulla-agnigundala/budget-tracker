import { useId, useState } from 'react'
import { AlertCircleIcon } from '../../components/icons'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { Field } from '../../components/ui/Field'
import { Select } from '../../components/ui/Select'
import { useToast } from '../../components/ui/toast'
import { CURRENCY_OPTIONS, DEFAULT_CURRENCY } from '../../constants/currencies'
import { ROUTES } from '../../constants/routes'
import { navigate } from '../../router/history'
import { getApiErrorMessage, getApiFieldErrors, isConflictError } from '../../services/apiError'
import { useSignUpMutation } from '../../services/usersApi'
import { EmailField, TextField } from './components/AuthFields'
import { AuthHeading, AuthLink, AuthTextButton, FormNotice, GoogleOption, type Notice } from './components/AuthParts'
import { PasswordStrength } from './components/PasswordStrength'
import { useAuthForm } from './hooks/useAuthForm'
import { checkEmail, checkName, checkNewPassword, checkTerms } from './utils/authForm'

const CHECKS = { name: checkName, email: checkEmail, password: checkNewPassword, terms: checkTerms }

/** Create an account with POST /sign-up, then open the dashboard. */
export default function SignupPage() {
  const termsErrorId = useId()
  const [notice, setNotice] = useState<Notice | null>(null)
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY)
  const { showToast } = useToast()
  const [signUp, { isLoading }] = useSignUpMutation()
  const { formRef, field, showFieldError, submit } = useAuthForm(CHECKS)
  const password = field('password')
  const terms = field('terms')

  const handleValid = async ({ name, email, password }: Record<keyof typeof CHECKS, string>) => {
    if (isLoading) return
    setNotice(null)
    try {
      const user = await signUp({ full_name: name.trim(), email: email.trim(), password, currency }).unwrap()
      showToast({ tone: 'success', title: 'Account created.', message: `Welcome, ${user.fullName}.` })
      navigate(ROUTES.dashboard.path, { replace: true })
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error)
      if (isConflictError(error)) showFieldError('email', getApiErrorMessage(error))
      else if (fieldErrors.full_name) showFieldError('name', fieldErrors.full_name)
      else if (fieldErrors.email) showFieldError('email', fieldErrors.email)
      else if (fieldErrors.password) showFieldError('password', fieldErrors.password)
      else setNotice({ tone: 'error', message: getApiErrorMessage(error) })
    }
  }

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
      <FormNotice notice={notice} />
      <form ref={formRef} noValidate onSubmit={(event) => submit(event, handleValid)} className="flex flex-col gap-4">
        <TextField {...field('name')} label="Full name" name="name" autoComplete="name" maxLength={100} placeholder="Your name" />
        <EmailField {...field('email')} />
        <TextField
          {...password}
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          maxLength={128}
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
                <AuthTextButton onClick={() => setNotice({ tone: 'info', message: 'The Terms aren’t available yet.' })}>Terms</AuthTextButton> and{' '}
                <AuthTextButton onClick={() => setNotice({ tone: 'info', message: 'The Privacy Policy isn’t available yet.' })}>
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
        <Button type="submit" disabled={isLoading} className="min-h-12 w-full">
          {isLoading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <GoogleOption
        label="Sign up with Google"
        onClick={() => setNotice({ tone: 'info', message: 'Google sign-up isn’t available yet.' })}
      />
    </>
  )
}
