// IPC Channel names
export const IPC_CHANNELS = {
  // Auth
  AUTH_IMAP_CONNECT: 'auth:imap-connect',
  AUTH_GMAIL_OAUTH: 'auth:gmail-oauth',
  AUTH_DISCONNECT: 'auth:disconnect',
  AUTH_GET_STATUS: 'auth:get-status',

  // Email
  EMAIL_FETCH: 'email:fetch',
  EMAIL_GET_DETAIL: 'email:get-detail',
  EMAIL_GET_FOLDERS: 'email:get-folders',

  // Categorize
  CATEGORIZE_BATCH: 'categorize:batch',
  CATEGORIZE_GET_CACHED: 'categorize:get-cached',
  CATEGORIZE_APPLY: 'categorize:apply',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
} as const;

export interface ImapConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

export interface EmailHeader {
  id: string;
  messageId: string;
  subject: string;
  from: { name: string; address: string };
  to: { name: string; address: string }[];
  date: string;
  snippet: string;
  folder: string;
  seen: boolean;
}

export interface EmailDetail extends EmailHeader {
  body: {
    text: string;
    html: string;
  };
  attachments: {
    filename: string;
    contentType: string;
    size: number;
  }[];
}

export interface CategorizedEmail {
  emailId: string;
  category: string;
}

export interface ConnectionStatus {
  connected: boolean;
  provider: 'imap' | 'gmail' | null;
  email: string | null;
}

export interface AppSettings {
  imapConfig?: ImapConfig;
  anthropicApiKey?: string;
  provider?: 'imap' | 'gmail';
}

// Electron API exposed via preload
export interface ElectronAPI {
  auth: {
    connectImap: (config: ImapConfig) => Promise<ConnectionStatus>;
    disconnect: () => Promise<void>;
    getStatus: () => Promise<ConnectionStatus>;
  };
  email: {
    fetch: (folder: string, limit: number, offset: number) => Promise<EmailHeader[]>;
    getDetail: (id: string) => Promise<EmailDetail>;
    getFolders: () => Promise<string[]>;
  };
  categorize: {
    batch: (emails: EmailHeader[]) => Promise<CategorizedEmail[]>;
    getCached: () => Promise<Record<string, string>>;
    apply: (assignments: { emailId: string; seq: number; category: string; folder: string }[]) => Promise<{ success: number; failed: number }>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    save: (settings: AppSettings) => Promise<void>;
  };
  openExternal: (url: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
