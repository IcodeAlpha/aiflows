'use server';

/**
 * @fileOverview Sanctum report flow.
 * Analyzes user data (journals, chats, habits, activities)
 * to generate a weekly reflection, suggestions, and encouragement.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// -------------------------------
// Input Schema (aligned to DB)
// -------------------------------
const SanctumReportInputSchema = z.object({
  journalEntries: z.array(
    z.object({
      id: z.string().uuid(),
      content: z.string(),
      created_at: z.string(),
    })
  ),
  chats: z.array(
    z.object({
      id: z.string().uuid(),
      content: z.string(),
      created_at: z.string(),
      role: z.enum(['user', 'assistant']),
    })
  ),
  habits: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string(),
      completed: z.boolean(),
      created_at: z.string(),
    })
  ),
  activities: z.array(
    z.object({
      id: z.string().uuid(),
      title: z.string(),
      completed: z.boolean(),
      created_at: z.string(),
    })
  ),
});
export type SanctumReportInput = z.infer<typeof SanctumReportInputSchema>;

// -------------------------------
// Output Schema
// -------------------------------
const SanctumReportOutputSchema = z.object({
  summary: z.string().describe('3–4 sentence overview of the week.'),
  reflection: z.string().describe('A thoughtful 4–6 sentence reflection.'),
  suggestions: z.array(z.string()).describe('2–3 gentle, practical suggestions.'),
  encouragement: z.string().describe('1–2 sentence uplifting note.'),
});
export type SanctumReportOutput = z.infer<typeof SanctumReportOutputSchema>;

// -------------------------------
// Prompt Definition
// -------------------------------
const sanctumReportPrompt = ai.definePrompt({
  name: 'sanctumReportPrompt',
  input: { schema: SanctumReportInputSchema },
  output: { schema: SanctumReportOutputSchema },
  prompt: `
You are a compassionate guide reviewing a person's full week in their Sanctum app.
You have access to their journals, chats with AI (role = "assistant"), tracked habits, and activities.

Your job:
1. Write a warm summary of the week (3–4 sentences).
2. Give a thoughtful reflection weaving together journals, chats, habits, and activities (4–6 sentences).
3. Suggest 2–3 gentle, practical suggestions for next week.
4. End with 1–2 sentences of encouragement.

### Data Provided
- Journals: {{#each journalEntries}} ({{created_at}}) {{content}} {{/each}}
- Chats: {{#each chats}} ({{created_at}} - {{role}}): {{content}} {{/each}}
- Habits: {{#each habits}} ({{created_at}}) {{name}} → Completed: {{completed}} {{/each}}
- Activities: {{#each activities}} ({{created_at}}) {{title}} → Done: {{completed}} {{/each}}
`,
});

// -------------------------------
// Flow Function
// -------------------------------
export async function generateSanctumReport(
  input: SanctumReportInput
): Promise<SanctumReportOutput> {
  const { output } = await sanctumReportPrompt(input);
  return output!;
}
