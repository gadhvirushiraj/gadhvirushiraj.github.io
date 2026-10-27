'use client';

import { useEffect, useRef, useState } from 'react';

// Abu Dhabi shares the Asia/Dubai zone (GST, UTC+4, no DST)
const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dubai',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// Two copies of 0–9 so a wrap (e.g. 9 → 0) can keep rolling forward into the
// second copy, then snap back to the first without anyone seeing the jump
const STRIP = [...'01234567890123456789'];

function RollingDigit({ value }: { value: number }) {
  const [pos, setPos] = useState(value);
  const [snap, setSnap] = useState(false);
  const prev = useRef(value);

  useEffect(() => {
    if (value === prev.current) return;
    setSnap(false);
    setPos(value < prev.current ? value + 10 : value);
    prev.current = value;
  }, [value]);

  // after a snap back to the first copy, re-enable the transition once it's painted
  useEffect(() => {
    if (!snap) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
    return () => cancelAnimationFrame(id);
  }, [snap]);

  function onRolled() {
    if (pos >= 10) {
      setSnap(true);
      setPos(pos - 10);
    }
  }

  return (
    <span className="odo-digit">
      <span
        className={`odo-strip${snap ? ' odo-strip--snap' : ''}`}
        style={{ '--pos': pos } as React.CSSProperties}
        onTransitionEnd={onRolled}
      >
        {STRIP.map((d, i) => <span key={i}>{d}</span>)}
      </span>
    </span>
  );
}

export function LocalTime() {
  // null until mounted: the site is pre-rendered at build time, so any time
  // rendered on the server would be wrong (and mismatch on hydration)
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setTime(fmt.format(new Date()));
      // re-run right after the next minute boundary
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  const groups = (time ?? '--:--').split(':');

  return (
    <div className="author-profile__time" title="Local time in Abu Dhabi (GST, UTC+4)">
      <time className="odo" aria-label={time ? `${time} in Abu Dhabi` : 'Local time in Abu Dhabi'}>
        {groups.map((g, gi) => (
          <span key={gi} className="odo-group" aria-hidden="true">
            {gi > 0 && <span className="odo-sep">:</span>}
            {[...g].map((c, ci) =>
              time
                ? <RollingDigit key={ci} value={Number(c)} />
                : <span key={ci} className="odo-digit odo-digit--empty">–</span>
            )}
          </span>
        ))}
      </time>
      <span className="author-profile__time-label">
        Abu Dhabi
        <span className="author-profile__time-zone">GST · UTC+4</span>
      </span>
    </div>
  );
}
