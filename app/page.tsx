import { getExperience } from '@/lib/experience';
import { getAchievements } from '@/lib/achievements';
import { AboutPage } from './AboutPage';

// Server wrapper: reads content/experience.md and content/achievements.md at build time,
// then hands them to the client page
export default function Page() {
  return <AboutPage experience={getExperience()} achievements={getAchievements()} />;
}
