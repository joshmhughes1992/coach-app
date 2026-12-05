export type AuthenticationError = {
  code?: string
  status?: number
  message?: string
}

function getErrorDetails(error: unknown): AuthenticationError {
  if (typeof error !== 'object' || error === null) return {}
  const candidate = error as AuthenticationError
  return {
    code: typeof candidate.code === 'string' ? candidate.code : undefined,
    status: typeof candidate.status === 'number' ? candidate.status : undefined,
    message: typeof candidate.message === 'string' ? candidate.message : undefined,
  }
}

export function isNetworkAuthenticationError(error: unknown) {
  if (error instanceof TypeError) return true

  const details = getErrorDetails(error)
  if (details.code === 'network_error' || details.code === 'fetch_failed') return true
  return details.status === 0 ||
    details.status === 502 ||
    details.status === 503 ||
    details.status === 504
}

export function isAuthenticationEmailRateLimit(error: unknown) {
  const details = getErrorDetails(error)
  return details.status === 429 ||
    details.code === '429' ||
    details.code === 'over_email_send_rate_limit' ||
    details.code === 'over_request_rate_limit'
}

export function normalizeLoginError(error: unknown) {
  if (isNetworkAuthenticationError(error)) {
    return 'We could not sign you in. Check your connection and try again.'
  }

  const details = getErrorDetails(error)
  if (
    details.code === 'invalid_credentials' ||
    details.code === 'bad_jwt' ||
    details.status === 400 ||
    details.status === 401 ||
    details.status === 403
  ) {
    return 'Email or password is incorrect.'
  }

  return 'We could not sign you in. Check your connection and try again.'
}

export function normalizeSignupError(error: unknown) {
  if (isNetworkAuthenticationError(error)) {
    return 'We could not create your account. Check your connection and try again.'
  }

  const details = getErrorDetails(error)
  const code = details.code

  if (code === 'weak_password') {
    return 'Use a stronger password with at least 8 characters.'
  }

  if (
    code === 'email_address_invalid' ||
    code === 'invalid_email' ||
    code === 'validation_failed'
  ) {
    return 'Enter a valid email address.'
  }

  if (
    code === 'email_send_failed' ||
    code === 'email_provider_disabled' ||
    code === 'email_not_confirmed'
  ) {
    return 'We could not send the confirmation email. Please try again.'
  }

  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    code === 'user_already_registered'
  ) {
    return 'We could not create an account with these details. Try signing in or reset your password.'
  }

  return 'We could not create your account. Please try again.'
}

export const GOOGLE_AUTH_ERROR =
  'Unable to continue with Google. Please try again.'

export function normalizeMagicLinkError(error: unknown) {
  if (isAuthenticationEmailRateLimit(error)) {
    return 'Too many email requests have been made. Please wait before trying again.'
  }
  if (isNetworkAuthenticationError(error)) {
    return 'We could not send a sign-in link. Check your connection and try again.'
  }
  return 'We could not send a sign-in link. Please try again.'
}

export function normalizePasswordResetError(error: unknown) {
  if (isAuthenticationEmailRateLimit(error)) {
    return 'Too many email requests have been made. Please wait before trying again.'
  }
  if (isNetworkAuthenticationError(error)) {
    return 'We could not send a password reset email. Check your connection and try again.'
  }
  return 'We could not send a password reset email. Please try again.'
}
