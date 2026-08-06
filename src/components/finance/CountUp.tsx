import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import { formatMoney } from "@/lib/finance/format";

interface Props {
  value: number;
  currency?: string | undefined;
  compact?: boolean | undefined;
  plain?: boolean | undefined;
  duration?: number | undefined;
  className?: string | undefined;
  suffix?: string | undefined;
}

/** Animated number that counts from 0 to the target value. */
export function CountUp({
  value,
  currency,
  compact,
  plain,
  duration = 1.1,
  className,
  suffix,
}: Props) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, duration]);

  const text = plain
    ? Math.round(display).toLocaleString()
    : formatMoney(display, currency, compact);

  return (
    <span className={className}>
      {text}
      {suffix}
    </span>
  );
}
