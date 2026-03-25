import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import type { ParsedMail, Attachment } from 'mailparser';
import { ImapConfig, EmailHeader, EmailDetail } from '../../shared/types';

let client: ImapFlow | null = null;
let currentConfig: ImapConfig | null = null;

export async function connectImap(config: ImapConfig): Promise<void> {
  if (client) {
    await disconnectImap();
  }

  client = new ImapFlow({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    logger: false,
  });

  await client.connect();
  currentConfig = config;
}

export async function disconnectImap(): Promise<void> {
  if (client) {
    await client.logout();
    client = null;
    currentConfig = null;
  }
}

export function isConnected(): boolean {
  return client !== null;
}

export function getCurrentEmail(): string | null {
  return currentConfig?.auth.user ?? null;
}

export async function getFolders(): Promise<string[]> {
  if (!client) throw new Error('Not connected');

  const mailboxes = await client.list();
  return mailboxes.map((mb) => mb.path);
}

export async function fetchEmails(
  folder: string,
  limit: number,
  offset: number
): Promise<EmailHeader[]> {
  if (!client) throw new Error('Not connected');

  const lock = await client.getMailboxLock(folder);
  try {
    const status = await client.status(folder, { messages: true });
    const total = status.messages || 0;

    if (total === 0) return [];

    const start = Math.max(1, total - offset - limit + 1);
    const end = Math.max(1, total - offset);

    if (start > end) return [];

    const emails: EmailHeader[] = [];
    const range = `${start}:${end}`;

    for await (const msg of client.fetch(range, {
      envelope: true,
      bodyStructure: true,
      flags: true,
      bodyParts: ['1'],
    })) {
      const env = msg.envelope;
      if (!env) continue;

      const from = env.from?.[0] || { name: '', address: '' };

      // Extract snippet from body part
      let snippet = '';
      try {
        const bodyPart = msg.bodyParts?.get('1');
        if (bodyPart) {
          snippet = bodyPart.toString('utf-8').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);
        }
      } catch {}

      emails.push({
        id: String(msg.seq),
        messageId: env.messageId || String(msg.seq),
        subject: env.subject || '(no subject)',
        from: {
          name: (from.name || from.address || '') as string,
          address: (from.address || '') as string,
        },
        to: (env.to || []).map((t: any) => ({
          name: (t.name || t.address || '') as string,
          address: (t.address || '') as string,
        })),
        date: env.date?.toISOString() || new Date().toISOString(),
        snippet,
        folder,
        seen: msg.flags?.has('\\Seen') || false,
      });
    }

    return emails.reverse();
  } finally {
    lock.release();
  }
}

export async function createFolder(path: string): Promise<void> {
  if (!client) throw new Error('Not connected');
  try {
    await client.mailboxCreate(path);
  } catch (err: any) {
    // Folder may already exist — ALREADYEXISTS is fine
    if (!err.message?.includes('ALREADYEXISTS') && !err.message?.includes('already exists')) {
      throw err;
    }
  }
}

export async function moveEmail(
  fromFolder: string,
  seq: number,
  toFolder: string
): Promise<void> {
  if (!client) throw new Error('Not connected');

  const lock = await client.getMailboxLock(fromFolder);
  try {
    await client.messageMove(String(seq), toFolder);
  } finally {
    lock.release();
  }
}

export async function labelEmail(
  fromFolder: string,
  seq: number,
  labelFolder: string
): Promise<void> {
  if (!client) throw new Error('Not connected');

  const lock = await client.getMailboxLock(fromFolder);
  try {
    // Copy to label folder (Gmail treats folder copy as adding a label)
    await client.messageCopy(String(seq), labelFolder);
  } finally {
    lock.release();
  }
}

export async function getEmailDetail(
  folder: string,
  id: string
): Promise<EmailDetail> {
  if (!client) throw new Error('Not connected');

  const lock = await client.getMailboxLock(folder);
  try {
    const seq = parseInt(id, 10);
    let detail: EmailDetail | null = null;

    for await (const msg of client.fetch(String(seq), {
      envelope: true,
      source: true,
      flags: true,
    })) {
      const env = msg.envelope;
      if (!env) continue;

      const from = env.from?.[0] || { name: '', address: '' };

      if (!msg.source) continue;
      const parsed = await simpleParser(msg.source) as ParsedMail;

      detail = {
        id: String(msg.seq),
        messageId: env.messageId || String(msg.seq),
        subject: env.subject || '(no subject)',
        from: {
          name: (from.name || from.address || '') as string,
          address: (from.address || '') as string,
        },
        to: (env.to || []).map((t: any) => ({
          name: (t.name || t.address || '') as string,
          address: (t.address || '') as string,
        })),
        date: env.date?.toISOString() || new Date().toISOString(),
        snippet: (parsed.text || '').slice(0, 200),
        folder,
        seen: msg.flags?.has('\\Seen') || false,
        body: {
          text: parsed.text || '',
          html: parsed.html || '',
        },
        attachments: (parsed.attachments || []).map((a: Attachment) => ({
          filename: a.filename || 'unnamed',
          contentType: a.contentType,
          size: a.size,
        })),
      };
    }

    if (!detail) throw new Error(`Email ${id} not found`);
    return detail;
  } finally {
    lock.release();
  }
}
