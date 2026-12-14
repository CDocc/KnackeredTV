import React, { useEffect, useState } from 'react';

// Time with a small muted AM/PM, and the date underneath
export const ClockDate = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const parts = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' }).formatToParts(now);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '';
  const period = parts.find((p) => p.type === 'dayPeriod')?.value;

  return (
    <div className="text-right">
      <div className="text-[38px] leading-none font-bold text-tv-text">
        {hour}:{minute}
        {period && <span className="ml-1.5 text-base font-medium text-tv-muted">{period}</span>}
      </div>
      <div className="mt-1 text-lg text-tv-muted">
        {now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
    </div>
  );
};
