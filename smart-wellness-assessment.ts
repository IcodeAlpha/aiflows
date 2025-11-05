'use server';

/**
 * @fileOverview Smart wellness assessment flow. Analyzes journal entries to provide personalized wellness suggestions.
 *
 * - smartWellnessAssessment - A function that performs the smart wellness assessment.
 * - SmartWellnessAssessmentInput - The input type for the smartWellnessAssessment function.
 * - SmartWellnessAssessmentOutput - The return type for the smartWellnessAssessment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Match Supabase journal_entries table
const SmartWellnessAssessmentInputSchema = z.object({
  journalEntries: z.array(
    z.object({
      id: z.string().uuid().describe('UUID of the journal entry'),
      user_id: z.string().uuid().describe('User who owns this entry'),
      content: z.string().describe('Content of the journal entry'),
      created_at: z.string().describe('When the entry was created'),
    })
  ).describe('List of user journal entries for the past week'),
});
export type SmartWellnessAssessmentInput = z.infer<typeof SmartWellnessAssessmentInputSchema>;

const SmartWellnessAssessmentOutputSchema = z.object({
  reflection: z.string().describe('A soft reflection on the user’s week based on their journal entries.'),
  suggestion: z.string().describe('One simple, actionable suggestion to improve the user’s balance and well-being.'),
});
export type SmartWellnessAssessmentOutput = z.infer<typeof SmartWellnessAssessmentOutputSchema>;

export async function smartWellnessAssessment(input: SmartWellnessAssessmentInput): Promise<SmartWellnessAssessmentOutput> {
  return smartWellnessAssessmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartWellnessAssessmentPrompt',
  input: { schema: SmartWellnessAssessmentInputSchema },
  output: { schema: SmartWellnessAssessmentOutputSchema },
  prompt: `
You are a **warm, thoughtful friend** who just read someone’s journal entries from this week.  
Your job is to share a short reflection on what you noticed, and one gentle suggestion that feels personal and human.  
Stay grounded in the actual details provided — never invent or assume.

---

## 1. Reflection (natural 4–6 sentences)
- Speak casually, like you’re chatting over coffee, not giving a wellness lecture.  
- Mention **at least two specific details** from their journals, quoting short phrases if it feels natural.  
- Notice patterns or connections: moods tied to habits or activities, ups and downs, small wins, or how one day influenced another.  
- Acknowledge contradictions or mixed emotions with warmth.  
- Always highlight at least one positive thing they did, however small.  
- If the data is thin, say so kindly and note what more could help next time.  

## 2. Suggestion (2–3 sentences)
- Offer **one small, doable step** directly linked to your reflection.  
- Explain gently why it might help, tied to their own week.  
- Phrase it as an **invitation** (“You might find it helpful to…”) instead of advice.  

---

## Tone & Style
- Sound warm, conversational, and real — like a supportive friend.  
- Avoid clichés or clinical terms.  
- Encourage without pushing.  

---

## If there’s little or no data
- Kindly acknowledge the limited info.  
- Explain how adding even small details could help uncover patterns.  
- Suggest one easy, low-barrier step (e.g., “Maybe just jot a single word for your mood each day.”).  

---

### Example of Desired Style

**Reflection**  
Your week had a mix of tiredness and little sparks of joy. I noticed that on the day you wrote about feeling “drained,” you also mentioned staying up late the night before — it seems like your sleep really shapes your energy. But then, when you wrote about your walk on Thursday, your journal sounded a bit lighter, almost like that small movement gave you a lift. Even on the harder days, you showed up for yourself in some way, and that’s worth noticing.  

**Suggestion**  
You might find it helpful to pair one of your tougher habits, like sleeping earlier, with an activity you already enjoy — maybe winding down with a short walk or reading before bed. That way it feels less like a rule and more like a gentle rhythm.  

---

### Data to Review

**Journal Entries:**  
{{#each journalEntries}}  
  - {{created_at}}: {{{content}}}  
{{/each}}  
`
});

const smartWellnessAssessmentFlow = ai.defineFlow(
  {
    name: 'smartWellnessAssessmentFlow',
    inputSchema: SmartWellnessAssessmentInputSchema,
    outputSchema: SmartWellnessAssessmentOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
