import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Loader2, Mail, Lock, Info, ExternalLink } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useEmailStore } from '../../store/emailStore';
import { ImapConfig } from '../../../shared/types';
import { detectProvider, getDefaultProvider } from '../../../shared/providers';

export default function SettingsPage() {
  const { setShowSettings, setConnectionStatus, connected, email: connectedEmail } = useUIStore();
  const { fetchEmails } = useEmailStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');

  // Auto-detect provider from email
  const provider = useMemo(() => {
    if (!email.includes('@')) return null;
    return detectProvider(email);
  }, [email]);

  const providerName = provider?.name || null;
  const providerHint = provider?.hint || null;

  useEffect(() => {
    window.electronAPI?.settings.get().then((settings) => {
      if (settings.imapConfig) {
        setEmail(settings.imapConfig.auth.user);
      }
    });
  }, []);

  const handleConnect = async () => {
    if (!email || !password) return;

    setConnecting(true);
    setError('');

    // Auto-detect or fallback to generic IMAP
    const detected = detectProvider(email);
    const domain = email.split('@')[1]?.toLowerCase() || '';
    const prov = detected || getDefaultProvider(domain);

    const config: ImapConfig = {
      host: prov.imapHost,
      port: prov.imapPort,
      secure: prov.secure,
      auth: { user: email, pass: password },
    };

    try {
      const status = await window.electronAPI.auth.connectImap(config);

      if ((status as any).error) {
        setError((status as any).error);
        setConnecting(false);
        return;
      }

      setConnectionStatus(status.connected, status.provider, status.email);
      await window.electronAPI.settings.save({ imapConfig: config, provider: 'imap' });

      setConnecting(false);
      await fetchEmails('INBOX');
      setShowSettings(false); // Auto-close settings after successful connect
    } catch (err: any) {
      setError(err.message || 'Не удалось подключиться');
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    await window.electronAPI.auth.disconnect();
    setConnectionStatus(false, null, null);
    setPassword('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && email && password && !connecting) {
      handleConnect();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3">
        <button
          onClick={() => setShowSettings(false)}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-lg font-semibold text-gray-900">Подключение почты</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-md mx-auto space-y-5">
          {/* Connected state */}
          {connected && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle size={22} className="text-green-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-green-800">Подключено</div>
                <div className="text-xs text-green-600 truncate">{connectedEmail}</div>
              </div>
              <button
                onClick={handleDisconnect}
                className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Отключить
              </button>
            </div>
          )}

          {/* Login form */}
          {!connected && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail size={24} className="text-blue-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">Войдите в почту</h3>
                <p className="text-xs text-gray-500 mt-1">Введите email и пароль — сервер определится автоматически</p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <XCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-red-700">{error}</span>
                </div>
              )}

              <div className="space-y-3" onKeyDown={handleKeyDown}>
                {/* Email */}
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                {/* Provider detected badge */}
                {providerName && (
                  <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                    <Info size={14} />
                    <span>Обнаружен <strong>{providerName}</strong> — настройки применены автоматически</span>
                  </div>
                )}

                {/* Password */}
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={providerHint ? 'Пароль приложения' : 'Пароль'}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Provider hint */}
                {providerHint && (
                  <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
                    <strong>Важно:</strong> {providerHint}
                  </div>
                )}

                {/* Google App Password link */}
                {provider?.name === 'Gmail' && (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      window.electronAPI.openExternal('https://myaccount.google.com/apppasswords');
                    }}
                    className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 hover:underline px-1"
                  >
                    <ExternalLink size={12} />
                    Получить пароль приложения Google
                  </a>
                )}

                {/* Connect button */}
                <button
                  onClick={handleConnect}
                  disabled={connecting || !email || !password}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium mt-2"
                >
                  {connecting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Подключение...
                    </>
                  ) : (
                    'Подключиться'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* How it works */}
          <div className="bg-gray-100 rounded-xl p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Как это работает?</h4>
            <ol className="text-xs text-gray-500 space-y-1.5 list-decimal list-inside">
              <li>Вы вводите email — мы автоматически находим IMAP-сервер</li>
              <li>Подключаемся и загружаем ваши письма</li>
              <li>Claude AI анализирует и сортирует письма по категориям</li>
            </ol>
          </div>

          {/* Common providers */}
          <div className="bg-gray-100 rounded-xl p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Поддерживаемые почтовые сервисы</h4>
            <div className="flex flex-wrap gap-2">
              {['Gmail', 'Outlook', 'Yahoo', 'Яндекс', 'Mail.ru', 'iCloud', 'Rambler'].map((name) => (
                <span key={name} className="px-2 py-1 bg-white rounded text-xs text-gray-600 border border-gray-200">
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
