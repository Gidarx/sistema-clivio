export const MIN_PASSWORD_LENGTH = 8;
export const PASSWORD_POLICY_HINT =
  'Use pelo menos 8 caracteres com letra maiuscula, minuscula, numero e simbolo.';

export function getPasswordPolicyError(password: string) {
  const hasMinimumLength = password.length >= MIN_PASSWORD_LENGTH;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(password);

  if (hasMinimumLength && hasUppercase && hasLowercase && hasNumber && hasSymbol) {
    return null;
  }

  return PASSWORD_POLICY_HINT;
}
