/**
 * Only allow redirects to paths inside this app. Prevents "open redirect" attacks such as
 * /login?redirect=https://evil.example or //evil.example.
 */
export function safeRedirectPath(target: string | null | undefined, fallback = '/'): string {
  if (!target?.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) {
    return fallback;
  }
  return target;
}
