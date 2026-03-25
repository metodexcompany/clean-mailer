import { IpcMain } from 'electron';
import { IPC_CHANNELS, ImapConfig } from '../../shared/types';
import * as emailProvider from '../services/email-provider';

export function registerAuthHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(IPC_CHANNELS.AUTH_IMAP_CONNECT, async (_event, config: ImapConfig) => {
    try {
      return await emailProvider.connect('imap', config);
    } catch (error: any) {
      return { connected: false, provider: null, email: null, error: error.message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_DISCONNECT, async () => {
    await emailProvider.disconnect();
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_GET_STATUS, () => {
    return emailProvider.getStatus();
  });
}
