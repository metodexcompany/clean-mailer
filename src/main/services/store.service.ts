import Store from 'electron-store';

let store: any = null;

export function getStore(): any {
  if (!store) {
    store = new Store({
      name: 'clean-mailer-config',
      encryptionKey: 'clean-mailer-v1',
    });
  }
  return store;
}
