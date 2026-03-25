import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { X, Paperclip } from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';
import CategoryBadge from './CategoryBadge';

export default function EmailDetail() {
  const { selectedEmail, categories, setSelectedEmail } = useEmailStore();

  if (!selectedEmail) return null;

  const category = categories[selectedEmail.id];

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              {selectedEmail.subject}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-700">
                {selectedEmail.from.name || selectedEmail.from.address}
              </span>
              <span className="text-xs text-gray-400">
                &lt;{selectedEmail.from.address}&gt;
              </span>
              {category && <CategoryBadge categoryId={category} />}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {formatFullDate(selectedEmail.date)}
            </div>
          </div>
          <button
            onClick={() => setSelectedEmail(null)}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>
        </div>
      </div>

      {/* Attachments */}
      {selectedEmail.attachments.length > 0 && (
        <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2 flex-wrap">
          <Paperclip size={14} className="text-gray-400" />
          {selectedEmail.attachments.map((att, i) => (
            <span
              key={i}
              className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs text-gray-600"
            >
              {att.filename} ({formatSize(att.size)})
            </span>
          ))}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {selectedEmail.body.html ? (
          <div
            className="prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: selectedEmail.body.html }}
          />
        ) : (
          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
            {selectedEmail.body.text}
          </pre>
        )}
      </div>
    </div>
  );
}

function formatFullDate(dateStr: string): string {
  try {
    return format(new Date(dateStr), "d MMMM yyyy, HH:mm", { locale: ru });
  } catch {
    return dateStr;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
