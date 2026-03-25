import { Search, RefreshCw } from 'lucide-react';
import { useEmailStore } from '../../store/emailStore';
import { useUIStore } from '../../store/uiStore';

export default function Header() {
  const { loading, fetchEmails, currentFolder } = useEmailStore();
  const { searchQuery, setSearchQuery } = useUIStore();

  return (
    <div className="h-14 border-b border-gray-200 bg-white flex items-center px-4 gap-4">
      {/* Search */}
      <div className="flex-1 relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Поиск писем..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
        />
      </div>

      {/* Current folder */}
      <span className="text-sm text-gray-500">{currentFolder}</span>

      {/* Sync button */}
      <button
        onClick={() => fetchEmails()}
        disabled={loading}
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
      >
        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        Обновить
      </button>
    </div>
  );
}
