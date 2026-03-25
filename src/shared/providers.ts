export interface MailProvider {
  name: string;
  imapHost: string;
  imapPort: number;
  secure: boolean;
  hint?: string;
}

// Auto-detect IMAP settings by email domain
const PROVIDERS: Record<string, MailProvider> = {
  'gmail.com': {
    name: 'Gmail',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    secure: true,
    hint: 'Нужен App Password: Google Account → Безопасность → 2FA → Пароли приложений',
  },
  'googlemail.com': {
    name: 'Gmail',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    secure: true,
    hint: 'Нужен App Password: Google Account → Безопасность → 2FA → Пароли приложений',
  },
  'outlook.com': {
    name: 'Outlook',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    secure: true,
  },
  'hotmail.com': {
    name: 'Outlook',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    secure: true,
  },
  'live.com': {
    name: 'Outlook',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    secure: true,
  },
  'yahoo.com': {
    name: 'Yahoo',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    secure: true,
    hint: 'Нужен App Password: Yahoo Account → Безопасность → Пароли приложений',
  },
  'yandex.ru': {
    name: 'Яндекс',
    imapHost: 'imap.yandex.ru',
    imapPort: 993,
    secure: true,
    hint: 'Нужен пароль приложения: Яндекс ID → Безопасность → Пароли приложений',
  },
  'yandex.com': {
    name: 'Яндекс',
    imapHost: 'imap.yandex.com',
    imapPort: 993,
    secure: true,
    hint: 'Нужен пароль приложения: Яндекс ID → Безопасность → Пароли приложений',
  },
  'ya.ru': {
    name: 'Яндекс',
    imapHost: 'imap.yandex.ru',
    imapPort: 993,
    secure: true,
    hint: 'Нужен пароль приложения: Яндекс ID → Безопасность → Пароли приложений',
  },
  'mail.ru': {
    name: 'Mail.ru',
    imapHost: 'imap.mail.ru',
    imapPort: 993,
    secure: true,
    hint: 'Нужен пароль приложения: Mail.ru → Безопасность → Пароли приложений',
  },
  'bk.ru': {
    name: 'Mail.ru',
    imapHost: 'imap.mail.ru',
    imapPort: 993,
    secure: true,
  },
  'list.ru': {
    name: 'Mail.ru',
    imapHost: 'imap.mail.ru',
    imapPort: 993,
    secure: true,
  },
  'inbox.ru': {
    name: 'Mail.ru',
    imapHost: 'imap.mail.ru',
    imapPort: 993,
    secure: true,
  },
  'icloud.com': {
    name: 'iCloud',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    secure: true,
    hint: 'Нужен App Password: appleid.apple.com → Безопасность → Пароли приложений',
  },
  'me.com': {
    name: 'iCloud',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    secure: true,
  },
  'rambler.ru': {
    name: 'Rambler',
    imapHost: 'imap.rambler.ru',
    imapPort: 993,
    secure: true,
  },
};

export function detectProvider(email: string): MailProvider | null {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return null;
  return PROVIDERS[domain] || null;
}

export function getDefaultProvider(domain: string): MailProvider {
  return {
    name: domain,
    imapHost: `imap.${domain}`,
    imapPort: 993,
    secure: true,
  };
}
