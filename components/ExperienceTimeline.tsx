import type { Experience } from '@/lib/experience';

export function ExperienceTimeline({ items }: { items: Experience[] }) {
  return (
    <ol className="exp-timeline">
      {items.map((item, i) => (
        <li key={i} className={`exp-timeline__item${item.current ? ' exp-timeline__item--current' : ''}`} style={{ '--i': i } as React.CSSProperties}>
          <div className="exp-timeline__dot" />
          <div className="exp-timeline__body">
            <span className="exp-timeline__role">{item.role}</span>
            <span className="exp-timeline__org">{item.org}</span>
            <span className="exp-timeline__date">{item.date}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
