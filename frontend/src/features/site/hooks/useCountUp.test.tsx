import { act, render, screen } from '@testing-library/react';
import { CountUp } from '../components/CountUp';
import { parseCount } from './useCountUp';

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

/** An IntersectionObserver the test can fire by hand. */
function stubIntersectionObserver() {
  let callback: ObserverCallback = () => undefined;
  let isObserving = false;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: ObserverCallback) {
        callback = cb;
      }
      observe = () => {
        isObserving = true;
      };
      disconnect = () => undefined;
    },
  );
  return {
    observed: () => isObserving,
    enter: () => {
      callback([{ isIntersecting: true }]);
    },
  };
}

describe('parseCount', () => {
  it('splits the text around the number', () => {
    expect(parseCount('+300')).toEqual({ prefix: '+', target: 300, suffix: '' });
    expect(parseCount('20+')).toEqual({ prefix: '', target: 20, suffix: '+' });
    expect(parseCount('3')).toEqual({ prefix: '', target: 3, suffix: '' });
  });

  it('returns null for text without a number', () => {
    expect(parseCount('Portugal')).toBeNull();
  });
});

describe('CountUp', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('shows the final figure at once when the browser cannot observe scrolling', () => {
    vi.stubGlobal('IntersectionObserver', undefined);

    render(<CountUp value="+300" />);

    expect(screen.getByText('+300', { selector: '[aria-hidden]' })).toBeInTheDocument();
  });

  it('starts at zero, counts up when scrolled into view and keeps the real value for screen readers', () => {
    vi.useFakeTimers();
    const observer = stubIntersectionObserver();

    render(<CountUp value="+300" />);
    expect(screen.getByText('+0')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('+300')).toHaveClass('sr-only');

    act(() => {
      observer.enter();
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText('+300', { selector: '[aria-hidden]' })).toBeInTheDocument();
  });

  it('shows the final figure at once when the visitor prefers reduced motion', () => {
    const observer = stubIntersectionObserver();
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: true,
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );

    render(<CountUp value="+300" />);

    expect(screen.getByText('+300', { selector: '[aria-hidden]' })).toBeInTheDocument();
    expect(observer.observed()).toBe(false);
  });

  it('shows text without a number as it is', () => {
    render(<CountUp value="Portugal" />);

    expect(screen.getByText('Portugal')).toBeInTheDocument();
  });
});
