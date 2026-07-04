// Ported from the original design's CATEGORY_ACCENT map so each category
// keeps its exact badge/stripe/icon styling after the React migration.
export type Category = 'روايات' | 'أدب' | 'تاريخ';

export const CATEGORIES: Category[] = ['روايات', 'أدب', 'تاريخ'];

export const CATEGORY_ACCENT: Record<Category, {
  badgeBg: string;
  badgeText: string;
  stripe: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}> = {
  'روايات': { badgeBg: 'rgba(249,115,22,0.14)', badgeText: '#ea580c', stripe: '#f97316', icon: '📖', iconBg: 'rgba(249,115,22,0.12)', iconColor: '#ea580c' },
  'أدب': { badgeBg: 'rgba(30,41,59,0.1)', badgeText: '#1e293b', stripe: '#1e293b', icon: '✒️', iconBg: 'rgba(30,41,59,0.08)', iconColor: '#1e293b' },
  'تاريخ': { badgeBg: 'rgba(22,163,74,0.14)', badgeText: '#15803d', stripe: '#16a34a', icon: '🏛', iconBg: 'rgba(22,163,74,0.12)', iconColor: '#15803d' },
};

export function accentFor(category: string) {
  return CATEGORY_ACCENT[category as Category] ?? CATEGORY_ACCENT['روايات'];
}
