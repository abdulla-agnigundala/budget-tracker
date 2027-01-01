import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { ROUTES } from '../../constants/routes'
import { EmailField } from './components/AuthFields'
import { AuthFooter, AuthHeading, AuthLink, FormNotice } from './components/AuthParts'
import { useAuthForm } from './hooks/useAuthForm'
import { checkEmail } from './utils/authForm'

const CHECKS = { email: checkEmail }

/** Ask for a password reset link. UI only: no email is sent yet, so a valid form says so. */
export default function ForgotPasswordPage() {
  const [notice, setNotice] = useState<string | null>(null)
  const { field, handleSubmit } = useAuthForm(CHECKS, () => setNotice('Resetting your password isn’t available yet.'))

  return (
    <>
      <AuthHeading title="Forgot your password?" description="Enter your email and we’ll send you a reset link" />
      <FormNotice message={notice} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <EmailField {...field('email')} />
        <Button type="submit" className="min-h-12 w-full">
          Send reset link
        </Button>
      </form>
      <AuthFooter>
        Remembered it?{' '}
        <AuthLink to={ROUTES.login.path} className="font-semibold">
          Back to sign in
        </AuthLink>
      </AuthFooter>
    </>
  )
}
