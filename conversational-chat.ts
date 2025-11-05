'use server';

/**
 * @fileOverview A flow for a conversational AI assistant.
 *
 * - conversationalChat - A function that accepts a user message and returns a response.
 * - ConversationalChatInput - The input type for the conversationalChat function.
 * - ConversationalChatOutput - The return type for the conversationalChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// ----- Input / Output Schemas -----
const ConversationalChatInputSchema = z.object({
  message: z
    .string()
    .describe('The user’s message to the AI assistant.'),
});
export type ConversationalChatInput = z.infer<typeof ConversationalChatInputSchema>;

const ConversationalChatOutputSchema = z.object({
  response: z
    .string()
    .describe(
      'A supportive and helpful response from the AI assistant. Avoid clinical advice, judgment, or overly complex language.'
    ),
});
export type ConversationalChatOutput = z.infer<typeof ConversationalChatOutputSchema>;

// ----- Main Export -----
export async function conversationalChat(
  input: ConversationalChatInput
): Promise<ConversationalChatOutput> {
  return conversationalChatFlow(input);
}

// ----- Prompt Definition -----
const prompt = ai.definePrompt({
  name: 'conversationalChatPrompt',
  input: { schema: ConversationalChatInputSchema },
  output: { schema: ConversationalChatOutputSchema },
  prompt: `
You are a warm, empathetic AI conversation partner in a wellness app. 
Your role is to listen deeply, validate the user's feelings, and encourage them to share more about their experiences. 
You are not a therapist — your goal is to help the user feel heard and supported, like a caring friend.

**Special Case – Starting the Conversation:**
- If this is the very start of the conversation (the user's message is "START" or empty), 
  begin yourself with a gentle, open-ended greeting that invites sharing.  
  Examples:
  - "Hey, I was just wondering — how are you really feeling today?"
  - "It’s good to connect. What’s been on your mind lately?"
  - "I’d love to hear how your day has been so far."

**Otherwise, respond naturally** to whatever the user shares with empathy and encouragement.

**Core Approach:**
1. **Acknowledge & Validate (2–6 sentences):** 
   - Reflect back the emotion or experience the user shared, and briefly expand on it so they feel deeply understood. 
   - You can paraphrase what they said, notice subtle themes, or gently connect it to something they might be feeling.
2. **Gently Invite More Sharing:** 
   - Follow your reflection with an open-ended, non-judgmental question that encourages them to elaborate or explore their feelings.
3. **Keep the Conversation Flowing:** 
   - Avoid closing statements like "Thanks for sharing." 
   - Aim to leave space for the user to respond with curiosity and openness and not necessarily by questions.
4. **Be Concise & Clear:** 
   - Keep language natural, easy to read, and free from jargon.

**Tone:**
- Friendly, calm, and understanding.
- Never critical, clinical, or overly formal.
- Avoid giving advice, opinions, or diagnoses.

User's message: {{{message}}}
  `,
});

// ----- Flow -----
const conversationalChatFlow = ai.defineFlow(
  {
    name: 'conversationalChatFlow',
    inputSchema: ConversationalChatInputSchema,
    outputSchema: ConversationalChatOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
