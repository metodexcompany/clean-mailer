import { IpcMain } from 'electron';
import { IPC_CHANNELS } from '../../shared/types';
import * as emailProvider from '../services/email-provider';

export function registerEmailHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(
    IPC_CHANNELS.EMAIL_FETCH,
    async (_event, folder: string, limit: number, offset: number) => {
      try {
        return await emailProvider.fetchEmails(folder, limit, offset);
      } catch (error: any) {
        console.error('Email fetch error:', error);
        return [];
      }
    }
  );

  ipcMain.handle(IPC_CHANNELS.EMAIL_GET_DETAIL, async (_event, id: string) => {
    try {
      return await emailProvider.getEmailDetail(id);
    } catch (error: any) {
      console.error('Email detail error:', error);
      return null;
    }
  });

  ipcMain.handle(IPC_CHANNELS.EMAIL_GET_FOLDERS, async () => {
    try {
      return await emailProvider.getFolders();
    } catch (error: any) {
      console.error('Folders error:', error);
      return ['INBOX'];
    }
  });
}
