export function isRecoverySearch(search: string) {
  const params = new URLSearchParams(search);
  return params.get('mode') === 'recovery';
}

export function getPasswordRecoveryRedirectUrl(origin: string) {
  return `${origin.replace(/\/$/, '')}/auth?mode=recovery`;
}

export function getEmailConfirmationRedirectUrl(origin: string) {
  return `${origin.replace(/\/$/, '')}/auth/confirmar-email`;
}
