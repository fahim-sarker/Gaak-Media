"use client";

import { useEffect, useState } from "react";

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownProps {
  /** Time left on mount, in milliseconds. The timer starts client-side. */
  durationMs: number;
  className?: string;
}

const EMPTY: Remaining = { days: 0, hours: 0, minutes: 0, seconds: 0 };

const DAY_MS = 86_400_000;

function getRemaining(deadline: number): Remaining {
  const diff = Math.max(0, deadline - Date.now());

  return {
    days: Math.floor(diff / DAY_MS),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
  };
}

const SIZE = 46;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface RingProps {
  value: string;
  progress: number;
}

function Ring({ value, progress }: RingProps) {
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: SIZE, height: SIZE }}
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        {/* track */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="rgba(255,255,255,0.08)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={STROKE}
        />
        {/* progress arc with round ends */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="#ffffff"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
          style={{ transition: "stroke-dashoffset 400ms linear" }}
        />
      </svg>

      <span className="relative z-1 text-[15px] font-semibold tabular-nums text-white md:text-base">
        {value}
      </span>
    </div>
  );
}

export default function Countdown({ durationMs, className }: CountdownProps) {
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const deadline = Date.now() + durationMs;
    const tick = () => setRemaining(getRemaining(deadline));

    tick();
    const interval = window.setInterval(tick, 1000);

    return () => window.clearInterval(interval);
  }, [durationMs]);

  const value = remaining ?? EMPTY;
  const totalDays = Math.max(1, Math.ceil(durationMs / DAY_MS));

  const units = [
    {
      label: "Days",
      value: String(value.days).padStart(2, "0"),
      progress: Math.min(1, (value.days + value.hours / 24) / totalDays),
    },
    {
      label: "Hours",
      value: String(value.hours),
      progress: value.hours / 24,
    },
    {
      label: "Minutes",
      value: String(value.minutes),
      progress: value.minutes / 60,
    },
    {
      label: "Second",
      value: String(value.seconds),
      progress: value.seconds / 60,
    },
  ];

  return (
    <div
      className={`flex w-full items-start justify-center gap-2.25 md:gap-2.5 ${className ?? ""}`}
      role="timer"
      aria-label={`Tournament ends in ${value.days} days, ${value.hours} hours, ${value.minutes} minutes and ${value.seconds} seconds`}
    >
      {units.map(unit => (
        <div
          className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
          key={unit.label}
        >
          <Ring value={unit.value} progress={unit.progress} />
          <span className="text-[9px] leading-none whitespace-nowrap text-white/90 md:text-[10px]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
