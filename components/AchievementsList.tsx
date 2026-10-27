import type { Achievement } from '@/lib/achievements';

export function AchievementsList({ items }: { items: Achievement[] }) {
  return (
    <div className="ach-grid">
      {items.map((item, i) => (
        <div key={i} className="ach-item" style={{ '--i': i } as React.CSSProperties}>
          <div className="ach-body">
            <span className="ach-title">{item.title}</span>
            <span className="ach-note">{item.note}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
