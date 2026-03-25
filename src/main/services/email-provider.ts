import * as imapService from './imap.service';
import { ImapConfig, EmailHeader, EmailDetail, ConnectionStatus } from '../../shared/types';

let activeProvider: 'imap' | 'gmail' | null = null;

export async function connect(provider: 'imap', config: ImapConfig): Promise<ConnectionStatus> {
  if (provider === 'imap') {
    await imapService.connectImap(config);
    activeProvider = 'imap';
    return {
      connected: true,
      provider: 'imap',
      email: config.auth.user,
    };
  }

  throw new Error(`Provider ${provider} not yet supported`);
}

export async function disconnect(): Promise<void> {
  if (activeProvider === 'imap') {
    await imapService.disconnectImap();
  }
  activeProvider = null;
}

export function getStatus(): ConnectionStatus {
  if (activeProvider === 'imap' && imapService.isConnected()) {
    return {
      connected: true,
      provider: 'imap',
      email: imapService.getCurrentEmail(),
    };
  }
  return { connected: false, provider: null, email: null };
}

export async function fetchEmails(
  folder: string,
  limit: number,
  offset: number
): Promise<EmailHeader[]> {
  if (activeProvider === 'imap') {
    return imapService.fetchEmails(folder, limit, offset);
  }
  throw new Error('Not connected to any email provider');
}

export async function getEmailDetail(id: string): Promise<EmailDetail> {
  if (activeProvider === 'imap') {
    return imapService.getEmailDetail('INBOX', id);
  }
  throw new Error('Not connected to any email provider');
}

export async function getFolders(): Promise<string[]> {
  if (activeProvider === 'imap') {
    return imapService.getFolders();
  }
  throw new Error('Not connected to any email provider');
}

export async function createFolder(path: string): Promise<void> {
  if (activeProvider === 'imap') {
    return imapService.createFolder(path);
  }
  throw new Error('Not connected to any email provider');
}

export async function labelEmail(
  fromFolder: string,
  seq: number,
  labelFolder: string
): Promise<void> {
  if (activeProvider === 'imap') {
    return imapService.labelEmail(fromFolder, seq, labelFolder);
  }
  throw new Error('Not connected to any email provider');
}
