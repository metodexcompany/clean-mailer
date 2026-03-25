import { IpcMain } from 'electron';
import { IPC_CHANNELS, AppSettings } from '../../shared/types';
import { getStore } from '../services/store.service';
import { resetClient } from '../services/claude.service';

export function registerSettingsHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => {
    const store = getStore();
    return {
      imapConfig: store.get('imapConfig'),
      anthropicApiKey: store.get('anthropicApiKey'),
      provider: store.get('provider'),
    } as AppSettings;
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, (_event, settings: AppSettings) => {
    const store = getStore();
    if (settings.imapConfig !== undefined) {
      store.set('imapConfig', settings.imapConfig);
    }
    if (settings.anthropicApiKey !== undefined) {
      store.set('anthropicApiKey', settings.anthropicApiKey);
      resetClient();
    }
    if (settings.provider !== undefined) {
      store.set('provider', settings.provider);
    }
  });
}
