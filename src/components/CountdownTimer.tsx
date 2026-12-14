import { useEffect, useState } from 'react';
import { REUNION_TARGET_MS, computeCountdown, padTwo } from '../novel/story';

export function CountdownTimer() {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { days, hours, minutes, seconds, isReached } = computeCountdown(nowMs, REUNION_TARGET_MS);

  if (isReached) {
    return (
      <div
        data-testid="reunion-countdown"
        className="rounded-xl border border-[#f4b860]/35 bg-[#190c06]/80 px-4 py-3 text-center"
      >
        <p className="font-serif text-xl font-semibold text-[#ffe2ab]">
          24.12.2026 · 06:00 — Этот день настал! ♥
        </p>
      </div>
    );
  }

  const units = [
    { label: 'дней', value: String(days) },
    { label: 'часов', value: padTwo(hours) },
    { label: 'минут', value: padTwo(minutes) },
    { label: 'секунд', value: padTwo(seconds) },
  ];

  return (
    <div
      data-testid="reunion-countdown"
      className="rounded-xl border border-[#f4b860]/30 bg-[#180c06]/84 px-4 py-2.5"
    >
      <p className="text-center text-xs font-medium text-[#f4b860]">
        До встречи вживую · 24.12.2026 в 06:00
      </p>
      <div className="mt-1.5 grid grid-cols-4 gap-2 text-center sm:gap-4">
        {units.map((unit) => (
          <div key={unit.label} className="flex flex-col items-center">
            <span className="font-serif text-2xl font-bold leading-none [font-variant-numeric:lining-nums_tabular-nums] text-[#ffe2ab] sm:text-[28px]">
              {unit.value}
            </span>
            <span className="mt-1 text-[11px] text-[#fdf4e8]/75">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
