import Sidebar from './Sidebar';
import Header from './Header';
import EmailList from '../email/EmailList';
import EmailDetail from '../email/EmailDetail';
import { useEmailStore } from '../../store/emailStore';
import { useUIStore } from '../../store/uiStore';
import EmptyState from '../common/EmptyState';

export default function MainLayout() {
  const { emails, selectedEmail } = useEmailStore();
  const { connected } = useUIStore();

  return (
    <div className="flex h-full w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <div className="flex-1 flex min-h-0">
          {!connected ? (
            <EmptyState
              title="Подключите почту"
              description="Перейдите в Настройки и введите данные IMAP-сервера для подключения к почте"
            />
          ) : emails.length === 0 ? (
            <EmptyState
              title="Нет писем"
              description="Нажмите 'Обновить' для загрузки писем"
            />
          ) : (
            <>
              <EmailList />
              {selectedEmail && <EmailDetail />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
