import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { useToast } from '../../components/ui/toast'
import { ROUTES } from '../../constants/routes'
import { navigate } from '../../router/history'
import { getApiErrorMessage } from '../../services/apiError'
import { useLoginMutation } from '../../services/usersApi'
import { EmailField, PasswordField } from './components/AuthFields'
import { AuthFooter, AuthHeading, AuthLink, FormNotice, GoogleOption, type Notice } from './components/AuthParts'
import { useAuthForm } from './hooks/useAuthForm'
import { checkEmail, checkPassword } from './utils/authForm'

const CHECKS = { email: checkEmail, password: checkPassword }

/**
 * Sign in with POST /login, then open the dashboard. The API has no sessions yet, so the other
 * pages don't require it and "Keep me signed in" has no effect.
 */
export default function LoginPage() {
  const [notice, setNotice] = useState<Notice | null>(null)
  const { showToast } = useToast()
  const [login, { isLoading }] = useLoginMutation()
  const { formRef, field, submit } = useAuthForm(CHECKS)

  const handleValid = async ({ email, password }: Record<keyof typeof CHECKS, string>) => {
    if (isLoading) return
    setNotice(null)
    try {
      const user = await login({ email: email.trim(), password }).unwrap()
      showToast({ tone: 'success', title: 'Signed in.', message: `Welcome back, ${user.fullName}.` })
      navigate(ROUTES.dashboard.path, { replace: true })
    } catch (error) {
      setNotice({ tone: 'error', message: getApiErrorMessage(error) })
    }
  }

  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to your account" />
      <FormNotice notice={notice} />
      <form ref={formRef} noValidate onSubmit={(event) => submit(event, handleValid)} className="flex flex-col gap-4">
        <EmailField {...field('email')} />
        <PasswordField
          {...field('password')}
          autoComplete="current-password"
          maxLength={128}
          placeholder="Your password"
          labelAction={<AuthLink to={ROUTES.forgotPassword.path}>Forgot password?</AuthLink>}
        />
        <Checkbox name="remember" defaultChecked label="Keep me signed in on this device" className="my-1" />
        <Button type="submit" disabled={isLoading} className="min-h-12 w-full">
          {isLoading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <GoogleOption
        label="Continue with Google"
        onClick={() => setNotice({ tone: 'info', message: 'Google sign-in isn’t available yet.' })}
      />
      <AuthFooter>
        New here?{' '}
        <AuthLink to={ROUTES.signup.path} className="font-semibold">
          Create an account
        </AuthLink>
      </AuthFooter>
    </>
  )
}
