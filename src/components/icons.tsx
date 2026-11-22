import {
  BookOpen,
  Bug,
  Code2,
  Crown,
  Globe2,
  Languages,
  Layers,
  MessageCircle,
  MessagesSquare,
  Orbit,
  Palette,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';
import type { AchievementIcon as AchievementIconName } from '../data/achievements';
import type { CategoryId, MissionId } from '../types';

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  QA: Bug,
  DEV: Code2,
  SECURITY: ShieldCheck,
  OTHER: Palette,
};

const MISSION_ICONS: Record<MissionId, LucideIcon> = {
  'beyond-your-stack': Layers,
  'indie-spirit': Rocket,
  'lost-in-translation': Languages,
};

const ACHIEVEMENT_ICONS: Record<AchievementIconName, LucideIcon> = {
  Sparkles,
  Users,
  Bug,
  Code2,
  ShieldCheck,
  Globe2,
  Orbit,
  MessageCircle,
  MessagesSquare,
  BookOpen,
  Scale,
  Crown,
};

export function CategoryIcon({ category, ...props }: { category: CategoryId } & LucideProps) {
  const Icon = CATEGORY_ICONS[category];
  return <Icon {...props} />;
}

export function MissionIcon({ mission, ...props }: { mission: MissionId } & LucideProps) {
  const Icon = MISSION_ICONS[mission];
  return <Icon {...props} />;
}

export function AchievementIcon({ icon, ...props }: { icon: AchievementIconName } & LucideProps) {
  const Icon = ACHIEVEMENT_ICONS[icon];
  return <Icon {...props} />;
}
