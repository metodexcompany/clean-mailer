import Anthropic from '@anthropic-ai/sdk';
import { EmailHeader, CategorizedEmail } from '../../shared/types';
import { CATEGORIES } from '../../shared/categories';
import { CLAUDE_MODEL, BATCH_SIZE } from '../../shared/constants';
import { getStore } from './store.service';

let anthropic: Anthropic | null = null;

// TODO: заменить на получение ключа через лицензию с нашего бэкенда
function getApiKey(): string {
  // 1. Environment variable (from .env or system)
  const envKey = process.env.ANTHROPIC_API_KEY;
  if (envKey) return envKey;

  // 2. Stored in electron-store (saved from settings)
  const storeKey = getStore().get('anthropicApiKey') as string;
  if (storeKey) return storeKey;

  throw new Error('API key not configured. Set ANTHROPIC_API_KEY in .env file.');
}

function getClient(): Anthropic {
  if (!anthropic) {
    anthropic = new Anthropic({ apiKey: getApiKey() });
  }
  return anthropic;
}

export function resetClient(): void {
  anthropic = null;
}

const SYSTEM_PROMPT = `You are an email categorization assistant. Your job is to classify emails into categories based on the sender, subject, and snippet.

Available categories:
${CATEGORIES.map((c) => `- ${c.id}: ${c.nameEn} (${c.name})`).join('\n')}

Rules:
1. Each email must be assigned exactly ONE category.
2. Respond ONLY with a valid JSON array.
3. Format: [{"id": "email_id", "category": "category_id"}]
4. Use category IDs (e.g., "work", "personal", "finance"), not display names.
5. If unsure, use "notifications" as the default.

Be accurate and consistent.`;

function buildUserPrompt(emails: EmailHeader[]): string {
  const items = emails.map((e) => ({
    id: e.id,
    from: `${e.from.name} <${e.from.address}>`,
    subject: e.subject,
    snippet: e.snippet.slice(0, 100),
    date: e.date,
  }));

  return `Categorize these emails:\n\n${JSON.stringify(items, null, 2)}`;
}

export async function categorizeEmails(
  emails: EmailHeader[]
): Promise<CategorizedEmail[]> {
  const client = getClient();
  const store = getStore();
  const cacheKey = 'categoryCache';
  const cache: Record<string, string> = (store.get(cacheKey) as Record<string, string>) || {};

  // Filter out already cached emails
  const uncached = emails.filter((e) => !cache[e.messageId]);

  if (uncached.length === 0) {
    return emails.map((e) => ({
      emailId: e.id,
      category: cache[e.messageId] || 'notifications',
    }));
  }

  // Process in batches
  const results: CategorizedEmail[] = [];

  console.log(`Categorizing ${uncached.length} uncached emails in batches of ${BATCH_SIZE}...`);

  for (let i = 0; i < uncached.length; i += BATCH_SIZE) {
    const batch = uncached.slice(i, i + BATCH_SIZE);
    console.log(`Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(uncached.length / BATCH_SIZE)}: ${batch.length} emails`);

    try {
      const response = await client.messages.create({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: buildUserPrompt(batch),
          },
        ],
      });

      const text = response.content
        .filter((b) => b.type === 'text')
        .map((b) => (b as { type: 'text'; text: string }).text)
        .join('');

      // Extract JSON from response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed: { id: string; category: string }[] = JSON.parse(jsonMatch[0]);
        const validCategories = new Set(CATEGORIES.map((c) => c.id));

        for (const item of parsed) {
          const category = validCategories.has(item.category)
            ? item.category
            : 'notifications';

          results.push({ emailId: item.id, category });

          // Find original email to cache by messageId
          const original = batch.find((e) => e.id === item.id);
          if (original) {
            cache[original.messageId] = category;
          }
        }
      }
    } catch (error: any) {
      console.error('Claude API error for batch:', error?.message || error);
      console.error('API key starts with:', process.env.ANTHROPIC_API_KEY?.slice(0, 15) || 'NOT SET');
      // Assign default category for failed batch
      for (const email of batch) {
        results.push({ emailId: email.id, category: 'notifications' });
      }
    }
  }

  // Save cache
  store.set(cacheKey, cache);

  // Include cached results for all requested emails
  for (const email of emails) {
    if (!results.find((r) => r.emailId === email.id)) {
      results.push({
        emailId: email.id,
        category: cache[email.messageId] || 'notifications',
      });
    }
  }

  return results;
}

export function getCachedCategories(): Record<string, string> {
  const store = getStore();
  return (store.get('categoryCache') as Record<string, string>) || {};
}
