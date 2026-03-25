import { useEffect, useState } from 'react';
import MainLayout from './components/layout/MainLayout';
import SettingsPage from './components/settings/SettingsPage';
import { useUIStore } from './store/uiStore';
import { useEmailStore } from './store/emailStore';

export default function App() {
  const { showSettings, setConnectionStatus } = useUIStore();
  const [initializing, setInitializing] = useState(true);
  const { setCachedCategories } = useEmailStore();

  useEffect(() => {
    if (!window.electronAPI) return;

    // Poll connection status — auto-reconnect may still be in progress
    let attempts = 0;
    const checkConnection = async () => {
      const status = await window.electronAPI.auth.getStatus();
      setConnectionStatus(status.connected, status.provider, status.email);

      if (!status.connected && attempts < 5) {
        attempts++;
        setTimeout(checkConnection, 1000);
      } else {
        setInitializing(false);
        if (status.connected) {
          useEmailStore.getState().fetchEmails('INBOX');
        }
      }
    };
    checkConnection();

    // Load cached categories
    window.electronAPI.categorize.getCached().then((cache) => {
      const entries = Object.entries(cache).map(([messageId, category]) => ({
        emailId: messageId,
        category,
      }));
      if (entries.length > 0) {
        useEmailStore.getState().setCategories(entries);
      }
    });
  }, []);

  if (initializing) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Подключение к почте...</p>
        </div>
      </div>
    );
  }

  if (showSettings) {
    return <SettingsPage />;
  }

  return <MainLayout />;
}
