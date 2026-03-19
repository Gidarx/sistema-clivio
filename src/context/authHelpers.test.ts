import { describe, expect, it } from 'vitest';
import { getEmailConfirmationRedirectUrl, getPasswordRecoveryRedirectUrl, isRecoverySearch } from './authHelpers';

describe('authHelpers', () => {
  it('detects recovery mode from the URL search string', () => {
    expect(isRecoverySearch('?mode=recovery')).toBe(true);
    expect(isRecoverySearch('?mode=signin')).toBe(false);
    expect(isRecoverySearch('')).toBe(false);
  });

  it('builds the password recovery redirect URL without double slashes', () => {
    expect(getPasswordRecoveryRedirectUrl('http://localhost:3000')).toBe('http://localhost:3000/auth?mode=recovery');
    expect(getPasswordRecoveryRedirectUrl('https://clivio.app/')).toBe('https://clivio.app/auth?mode=recovery');
  });

  it('builds the email confirmation redirect URL without double slashes', () => {
    expect(getEmailConfirmationRedirectUrl('http://localhost:3000')).toBe('http://localhost:3000/auth/confirmar-email');
    expect(getEmailConfirmationRedirectUrl('https://clivio.app/')).toBe('https://clivio.app/auth/confirmar-email');
  });
});
