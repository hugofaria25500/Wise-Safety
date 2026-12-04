import { safeRedirectPath } from './safe-redirect';

describe('safeRedirectPath', () => {
  it('accepts paths inside the app', () => {
    expect(safeRedirectPath('/academia?q=a')).toBe('/academia?q=a');
  });

  it.each([null, undefined, '', 'https://evil.example', '//evil.example', '/\\evil.example'])(
    'rejects %s and uses the fallback',
    (target) => {
      expect(safeRedirectPath(target, '/home')).toBe('/home');
    },
  );
});
