import { describe, expect, it } from 'vitest'
import {
  normalizeLoginError,
  normalizeSignupError,
  normalizeMagicLinkError,
  normalizePasswordResetError,
} from './authErrors'

describe('authentication error normalization', () => {
  it('normalizes invalid login credentials', () => {
    expect(normalizeLoginError({
      code: 'invalid_credentials',
      status: 400,
      message: 'Raw provider invalid credentials',
    })).toBe('Email or password is incorrect.')
  })

  it('normalizes login network failures', () => {
    expect(normalizeLoginError({
      code: 'network_error',
      status: 503,
      message: 'Raw network detail',
    })).toBe('We could not sign you in. Check your connection and try again.')
  })

  it('normalizes signup, existing-account and delivery failures', () => {
    expect(normalizeSignupError({
      code: 'invalid_email',
      status: 400,
      message: 'Raw invalid email',
    })).toBe('Enter a valid email address.')
    expect(normalizeSignupError({
      code: 'weak_password',
      status: 422,
      message: 'Raw weak password',
    })).toBe('Use a stronger password with at least 8 characters.')
    expect(normalizeSignupError({
      code: 'email_send_failed',
      status: 500,
      message: 'Raw provider detail',
    })).toBe('We could not send the confirmation email. Please try again.')
    expect(normalizeSignupError({
      code: 'user_already_exists',
      status: 422,
      message: 'User already registered',
    })).toBe('We could not create an account with these details. Try signing in or reset your password.')
  })

  it('normalizes unknown signup failures safely', () => {
    expect(normalizeSignupError({
      code: 'unexpected_code',
      status: 500,
      message: 'Sensitive internal detail',
    })).toBe('We could not create your account. Please try again.')
  })

  it('normalizes email rate limits', () => {
    expect(normalizeMagicLinkError({
      code: 'over_email_send_rate_limit',
      status: 429,
      message: 'Raw rate-limit detail',
    })).toBe('Too many email requests have been made. Please wait before trying again.')
    expect(normalizePasswordResetError({
      code: 'over_request_rate_limit',
      status: 429,
      message: 'Raw rate-limit detail',
    })).toBe('Too many email requests have been made. Please wait before trying again.')
  })

  it('normalizes unknown magic-link failures safely', () => {
    expect(normalizeMagicLinkError({
      code: 'unexpected_code',
      status: 500,
      message: 'Sensitive provider detail',
    })).toBe('We could not send a sign-in link. Please try again.')
  })
})
