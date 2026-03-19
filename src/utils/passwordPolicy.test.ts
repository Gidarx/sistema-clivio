import { describe, expect, it } from 'vitest';
import { MIN_PASSWORD_LENGTH, getPasswordPolicyError } from './passwordPolicy';

describe('passwordPolicy', () => {
  it('accepts strong passwords', () => {
    expect(getPasswordPolicyError('Str0ng!Password')).toBeNull();
  });

  it('rejects passwords shorter than the minimum length', () => {
    expect(getPasswordPolicyError('Aa1!abc')).not.toBeNull();
    expect('Aa1!abc'.length).toBeLessThan(MIN_PASSWORD_LENGTH);
  });

  it('rejects passwords without all required character classes', () => {
    expect(getPasswordPolicyError('alllowercase123!')).not.toBeNull();
    expect(getPasswordPolicyError('ALLUPPERCASE123!')).not.toBeNull();
    expect(getPasswordPolicyError('NoSymbols1234')).not.toBeNull();
  });
});
