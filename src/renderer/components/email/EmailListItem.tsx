import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { EmailHeader } from '../../../shared/types';
import CategoryBadge from './CategoryBadge';

interface Props {
  email: EmailHeader;
  category?: string;
  selected: boolean;
  onClick: () => void;
}

export default function EmailListItem({ email, category, selected, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors ${
        selected
          ? 'bg-blue-50 border-l-2 border-l-blue-600'
          : 'hover:bg-gray-50'
      } ${!email.seen ? 'bg-white' : 'bg-gray-50/50'}`}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className={`text-sm truncate ${!email.seen ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
          {email.from.name || email.from.address}
        </span>
        <span className="text-xs text-gray-400 whitespace-nowrap">
          {formatDate(email.date)}
        </span>
      </div>
      <div className={`text-sm truncate mb-1 ${!email.seen ? 'font-medium text-gray-800' : 'text-gray-600'}`}>
        {email.subject}
      </div>
      <div className="flex items-center gap-2">
        {email.snippet && (
          <span className="text-xs text-gray-400 truncate flex-1">
            {email.snippet}
          </span>
        )}
        {category && <CategoryBadge categoryId={category} />}
      </div>
    </div>
  );
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return format(date, 'HH:mm');
    } else if (diffDays < 7) {
      return format(date, 'EEE', { locale: ru });
    } else {
      return format(date, 'd MMM', { locale: ru });
    }
  } catch {
    return '';
  }
}
