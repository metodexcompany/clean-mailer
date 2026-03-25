import { CATEGORIES } from '../../../shared/categories';
import { useEmailStore } from '../../store/emailStore';
import { useUIStore } from '../../store/uiStore';
import {
  AlertCircle, Briefcase, User, DollarSign, Newspaper,
  Users, ShieldOff, Plane, ShoppingBag, Heart,
  GraduationCap, Bell, Shield, Mail, Settings, Sparkles, FolderSync,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ size?: number; className?: string }>> = {
  AlertCircle, Briefcase, User, DollarSign, Newspaper,
  Users, ShieldOff, Plane, ShoppingBag, Heart,
  GraduationCap, Bell, Shield,
};

export default function Sidebar() {
  const { emails, categories, categorizing, applying } = useEmailStore();
  const { activeCategory, setActiveCategory, setShowSettings, connected, email } = useUIStore();
  const { categorizeEmails, applyCategoriesToMail } = useEmailStore();

  // Count emails per category
  const counts: Record<string, number> = {};
  let uncategorized = 0;
  for (const e of emails) {
    const cat = categories[e.id];
    if (cat) {
      counts[cat] = (counts[cat] || 0) + 1;
    } else {
      uncategorized++;
    }
  }

  return (
    <div className="w-[280px] min-w-[280px] h-full bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-1">
          <Mail size={20} className="text-blue-600" />
          <h1 className="text-lg font-bold text-gray-900">Clean Mailer</h1>
        </div>
        {connected && email && (
          <p className="text-xs text-gray-500 truncate">{email}</p>
        )}
      </div>

      {/* AI Categorize Button */}
      <div className="p-3 space-y-2">
        <button
          onClick={() => categorizeEmails()}
          disabled={categorizing || emails.length === 0}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
        >
          <Sparkles size={16} />
          {categorizing ? 'Категоризация...' : 'Категоризировать'}
        </button>

        {/* Apply to mail button - show only when categories exist */}
        {Object.keys(categories).length > 0 && (
          <button
            onClick={async () => {
              const result = await applyCategoriesToMail() as any;
              if (result.skipped > 0 && result.success === 0) {
                alert('Все письма уже рассортированы в почте.');
              } else if (result.success > 0) {
                alert(`Готово! ${result.success} писем рассортировано.${result.skipped > 0 ? ` Пропущено (уже применено): ${result.skipped}` : ''}${result.failed > 0 ? ` Ошибок: ${result.failed}` : ''}`);
              }
            }}
            disabled={applying}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            <FolderSync size={16} />
            {applying ? 'Применяю...' : 'Применить в почте'}
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto px-2">
        {/* All Emails */}
        <button
          onClick={() => setActiveCategory(null)}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${
            activeCategory === null
              ? 'bg-blue-50 text-blue-700 font-medium'
              : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Mail size={18} className="text-gray-500" />
          <span className="flex-1 text-left">Все письма</span>
          <span className="text-xs text-gray-400">{emails.length}</span>
        </button>

        {uncategorized > 0 && (
          <button
            onClick={() => setActiveCategory('uncategorized')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors mb-1 ${
              activeCategory === 'uncategorized'
                ? 'bg-gray-200 text-gray-800 font-medium'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Bell size={18} className="text-gray-400" />
            <span className="flex-1 text-left">Без категории</span>
            <span className="text-xs text-gray-400">{uncategorized}</span>
          </button>
        )}

        <div className="h-px bg-gray-200 my-2" />

        {CATEGORIES.map((cat) => {
          const count = counts[cat.id] || 0;
          if (count === 0 && activeCategory !== cat.id) return null;

          const IconComponent = ICON_MAP[cat.icon];
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
                activeCategory === cat.id
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {IconComponent && (
                <IconComponent size={18} className="shrink-0" />
              )}
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <span className="flex-1 text-left">{cat.name}</span>
              <span className="text-xs text-gray-400">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom: Settings */}
      <div className="p-3 border-t border-gray-200">
        <button
          onClick={() => setShowSettings(true)}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Settings size={18} />
          Настройки
        </button>
      </div>
    </div>
  );
}
