const MIN_PASSWORD_LENGTH = 8
const LONG_PASSWORD_LENGTH = 12
const HAS_NUMBER = /\p{N}/u
/** Anything that isn't a letter, accent mark, number or space. */
const HAS_SYMBOL = /[^\p{L}\p{M}\p{N}\s]/u

/** Each check returns what is wrong with the value, or undefined if it is fine. */
type Check = (value: string) => string | undefined

/** The checks for a form, keyed by the field's `name`, in the order the fields appear. */
export type AuthFormChecks<Name extends string> = Record<Name, Check>

export const checkName: Check = (value) => (value.trim() ? undefined : 'Enter your name.')

// Only catches obvious typos; whether the address exists is for the API to find out.
export const checkEmail: Check = (value) => {
  const email = value.trim()
  if (!email) return 'Enter your email.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : 'Enter a valid email, like you@example.com.'
}

/** For signing in: an existing password is never judged on length. */
export const checkPassword: Check = (value) => (value ? undefined : 'Enter your password.')

export const checkNewPassword: Check = (value) => {
  if (!value) return 'Choose a password.'
  if (value.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  const missing = [HAS_NUMBER.test(value) ? null : 'a number', HAS_SYMBOL.test(value) ? null : 'a symbol'].filter(Boolean)
  return missing.length > 0 ? `Add ${missing.join(' and ')}.` : undefined
}

/** A checkbox's value is '' until it is ticked (see useAuthForm). */
export const checkTerms: Check = (value) =>
  value ? undefined : 'Agree to the Terms and Privacy Policy to continue.'

export const MAX_PASSWORD_SCORE = 4

/** 0 (empty) to 4 (strong). A password that passes checkNewPassword scores at least 3. */
export function getPasswordScore(password: string): number {
  if (!password) return 0
  if (password.length < MIN_PASSWORD_LENGTH) return 1
  const bonuses = [HAS_NUMBER.test(password), HAS_SYMBOL.test(password), password.length >= LONG_PASSWORD_LENGTH]
  return 1 + bonuses.filter(Boolean).length
}
