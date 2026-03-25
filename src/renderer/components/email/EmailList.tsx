import { useMemo } from 'react';
import { useEmailStore } from '../../store/emailStore';
import { useUIStore } from '../../store/uiStore';
import EmailListItem from './EmailListItem';
import { Loader2 } from 'lucide-react';

export default function EmailList() {
  const { emails, categories, selectedEmail, loading, openEmail } = useEmailStore();
  const { activeCategory, searchQuery } = useUIStore();

  const filtered = useMemo(() => {
    let result = emails;

    // Filter by category
    if (activeCategory === 'uncategorized') {
      result = result.filter((e) => !categories[e.id]);
    } else if (activeCategory) {
      result = result.filter((e) => categories[e.id] === activeCategory);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.subject.toLowerCase().includes(q) ||
          e.from.name.toLowerCase().includes(q) ||
          e.from.address.toLowerCase().includes(q) ||
          e.snippet.toLowerCase().includes(q)
      );
    }

    return result;
  }, [emails, categories, activeCategory, searchQuery]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="w-[400px] min-w-[300px] border-r border-gray-200 overflow-y-auto bg-white">
      {filtered.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-400">
          Нет писем в этой категории
        </div>
      ) : (
        filtered.map((email) => (
          <EmailListItem
            key={email.id}
            email={email}
            category={categories[email.id]}
            selected={selectedEmail?.id === email.id}
            onClick={() => openEmail(email.id)}
          />
        ))
      )}
    </div>
  );
}
