import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { ROUTES } from '../../constants/routes'
import { EmailField, PasswordField } from './components/AuthFields'
import { AuthFooter, AuthHeading, AuthLink, FormNotice, GoogleOption } from './components/AuthParts'
import { useAuthForm } from './hooks/useAuthForm'
import { checkEmail, checkPassword } from './utils/authForm'

const CHECKS = { email: checkEmail, password: checkPassword }

/** Sign in. UI only: the API has no accounts yet, so a valid form says so instead of signing in. */
export default function LoginPage() {
  const [notice, setNotice] = useState<string | null>(null)
  const { field, handleSubmit } = useAuthForm(CHECKS, () => setNotice('Signing in isn’t available yet.'))

  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to your account" />
      <FormNotice message={notice} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        <EmailField {...field('email')} />
        <PasswordField
          {...field('password')}
          autoComplete="current-password"
          placeholder="Your password"
          labelAction={<AuthLink to={ROUTES.forgotPassword.path}>Forgot password?</AuthLink>}
        />
        <Checkbox name="remember" defaultChecked label="Keep me signed in on this device" className="my-1" />
        <Button type="submit" className="min-h-12 w-full">
          Sign in
        </Button>
      </form>
      <GoogleOption label="Continue with Google" onClick={() => setNotice('Google sign-in isn’t available yet.')} />
      <AuthFooter>
        New here?{' '}
        <AuthLink to={ROUTES.signup.path} className="font-semibold">
          Create an account
        </AuthLink>
      </AuthFooter>
    </>
  )
}
