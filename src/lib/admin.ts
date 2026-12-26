export const ADMIN_EMAIL = 'muhammedjepbarov@gmail.com';

export function isAdminEmail(email?: string | null): boolean {
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL;
}
