import { IpcMain } from 'electron';
import { IPC_CHANNELS, EmailHeader } from '../../shared/types';
import { categorizeEmails, getCachedCategories } from '../services/claude.service';
import * as emailProvider from '../services/email-provider';
import { CATEGORIES } from '../../shared/categories';
export function registerCategorizeHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(
    IPC_CHANNELS.CATEGORIZE_BATCH,
    async (_event, emails: EmailHeader[]) => {
      try {
        return await categorizeEmails(emails);
      } catch (error: any) {
        console.error('Categorization error:', error);
        return emails.map((e) => ({ emailId: e.id, category: 'notifications' }));
      }
    }
  );

  ipcMain.handle(IPC_CHANNELS.CATEGORIZE_GET_CACHED, () => {
    return getCachedCategories();
  });

  ipcMain.handle(
    IPC_CHANNELS.CATEGORIZE_APPLY,
    async (
      _event,
      assignments: { emailId: string; seq: number; category: string; folder: string }[]
    ) => {
      let success = 0;
      let failed = 0;

      // Group by category to batch folder creation
      const categoryFolders = new Set(assignments.map((a) => a.category));

      // Create all needed label folders first
      for (const catId of categoryFolders) {
        const cat = CATEGORIES.find((c) => c.id === catId);
        if (!cat) continue;
        try {
          await emailProvider.createFolder(cat.name);
        } catch (err: any) {
          console.error(`Failed to create folder ${cat.name}:`, err.message);
        }
      }

      // Apply labels — Gmail IMAP ignores duplicates automatically
      for (const assignment of assignments) {
        const cat = CATEGORIES.find((c) => c.id === assignment.category);
        if (!cat) { failed++; continue; }

        try {
          await emailProvider.labelEmail(assignment.folder, assignment.seq, cat.name);
          success++;
        } catch (err: any) {
          console.error(`Failed to label email ${assignment.emailId}:`, err.message);
          failed++;
        }
      }

      return { success, failed };
    }
  );
}
