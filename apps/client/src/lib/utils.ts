export function initials(name?: { firstName?: string; lastName?: string }) {
  const a = (name?.firstName?.[0] || '').toUpperCase();
  const b = (name?.lastName?.[0] || '').toUpperCase();
  return a + b || '?';
}
