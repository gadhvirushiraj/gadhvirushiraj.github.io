import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface Experience {
  role: string;
  org: string;
  date: string;
  current?: boolean;
}

// Entries are shown in file order (newest first), from content/experience.md
export function getExperience(): Experience[] {
  const raw = fs.readFileSync(path.join(process.cwd(), 'content/experience.md'), 'utf8');
  const { data } = matter(raw);
  return (data.experience ?? []).map((e: Record<string, unknown>) => ({
    role:    String(e.role ?? ''),
    org:     String(e.org ?? ''),
    date:    String(e.date ?? ''),
    current: e.current === true,
  }));
}
