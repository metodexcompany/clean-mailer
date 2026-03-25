export interface CategoryDefinition {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  color: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { id: 'important', name: 'Важное', nameEn: 'Important', icon: 'AlertCircle', color: '#EF4444' },
  { id: 'work', name: 'Работа', nameEn: 'Work', icon: 'Briefcase', color: '#3B82F6' },
  { id: 'personal', name: 'Личное', nameEn: 'Personal', icon: 'User', color: '#8B5CF6' },
  { id: 'finance', name: 'Финансы', nameEn: 'Finance', icon: 'DollarSign', color: '#10B981' },
  { id: 'newsletters', name: 'Рассылки', nameEn: 'Newsletters', icon: 'Newspaper', color: '#F59E0B' },
  { id: 'social', name: 'Соцсети', nameEn: 'Social', icon: 'Users', color: '#EC4899' },
  { id: 'spam', name: 'Спам', nameEn: 'Spam', icon: 'ShieldOff', color: '#6B7280' },
  { id: 'travel', name: 'Путешествия', nameEn: 'Travel', icon: 'Plane', color: '#06B6D4' },
  { id: 'shopping', name: 'Покупки', nameEn: 'Shopping', icon: 'ShoppingBag', color: '#F97316' },
  { id: 'health', name: 'Здоровье', nameEn: 'Health', icon: 'Heart', color: '#14B8A6' },
  { id: 'education', name: 'Образование', nameEn: 'Education', icon: 'GraduationCap', color: '#6366F1' },
  { id: 'notifications', name: 'Уведомления', nameEn: 'Notifications', icon: 'Bell', color: '#A855F7' },
  { id: 'security', name: 'Безопасность', nameEn: 'Security', icon: 'Shield', color: '#DC2626' },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
