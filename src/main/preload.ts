const { contextBridge, ipcRenderer, shell } = require('electron');

const IPC = {
  AUTH_IMAP_CONNECT: 'auth:imap-connect',
  AUTH_GMAIL_OAUTH: 'auth:gmail-oauth',
  AUTH_DISCONNECT: 'auth:disconnect',
  AUTH_GET_STATUS: 'auth:get-status',
  EMAIL_FETCH: 'email:fetch',
  EMAIL_GET_DETAIL: 'email:get-detail',
  EMAIL_GET_FOLDERS: 'email:get-folders',
  CATEGORIZE_BATCH: 'categorize:batch',
  CATEGORIZE_GET_CACHED: 'categorize:get-cached',
  CATEGORIZE_APPLY: 'categorize:apply',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
};

contextBridge.exposeInMainWorld('electronAPI', {
  auth: {
    connectImap: (config: any) =>
      ipcRenderer.invoke(IPC.AUTH_IMAP_CONNECT, config),
    disconnect: () =>
      ipcRenderer.invoke(IPC.AUTH_DISCONNECT),
    getStatus: () =>
      ipcRenderer.invoke(IPC.AUTH_GET_STATUS),
  },
  email: {
    fetch: (folder: string, limit: number, offset: number) =>
      ipcRenderer.invoke(IPC.EMAIL_FETCH, folder, limit, offset),
    getDetail: (id: string) =>
      ipcRenderer.invoke(IPC.EMAIL_GET_DETAIL, id),
    getFolders: () =>
      ipcRenderer.invoke(IPC.EMAIL_GET_FOLDERS),
  },
  categorize: {
    batch: (emails: any[]) =>
      ipcRenderer.invoke(IPC.CATEGORIZE_BATCH, emails),
    getCached: () =>
      ipcRenderer.invoke(IPC.CATEGORIZE_GET_CACHED),
    apply: (assignments: any[]) =>
      ipcRenderer.invoke(IPC.CATEGORIZE_APPLY, assignments),
  },
  settings: {
    get: () =>
      ipcRenderer.invoke(IPC.SETTINGS_GET),
    save: (settings: any) =>
      ipcRenderer.invoke(IPC.SETTINGS_SAVE, settings),
  },
  openExternal: (url: string) =>
    ipcRenderer.invoke('shell:open-external', url),
});
