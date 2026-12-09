import { parseCount, useCountUp } from '../hooks/useCountUp';

type CountUpProps = { value: string };

/** A figure such as "+300" that counts up when it scrolls into view. Screen readers get the final text. */
export function CountUp({ value }: CountUpProps) {
  const count = parseCount(value);
  const { ref, value: shown } = useCountUp<HTMLSpanElement>(count?.target ?? 0);
  if (!count) return <>{value}</>;

  return (
    <>
      <span ref={ref} aria-hidden>
        {count.prefix}
        {shown}
        {count.suffix}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
