import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface Achievement {
  title: string;
  note: string;
}

// Entries are shown in file order (newest first), from content/achievements.md
export function getAchievements(): Achievement[] {
  const raw = fs.readFileSync(path.join(process.cwd(), 'content/achievements.md'), 'utf8');
  const { data } = matter(raw);
  return (data.achievements ?? []).map((a: Record<string, unknown>) => ({
    title: String(a.title ?? ''),
    note:  String(a.note ?? ''),
  }));
}
