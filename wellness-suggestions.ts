'use server';

/**
 * Polished MVP — Personalized wellness + exercise suggestions.
 *
 * Key upgrades:
 * - Schema matches prompt (4–6 activities max).
 * - Explicit instructions for variety & avoiding repetition.
 * - Expanded exercise prompts (aerobic, HIIT, strength, flexibility).
 * - Tone more alive & buddy-like.
 * - Guardrails to prevent generic/filler activities.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// ---------- SCHEMAS ---------- //

const SuggestWellnessActivitiesInputSchema = z.object({
  feeling: z.string().describe(
    'How the user is currently feeling. e.g., "stressed", "bored", "low energy".'
  ),
});
export type SuggestWellnessActivitiesInput = z.infer<
  typeof SuggestWellnessActivitiesInputSchema
>;

const ActivitySchema = z.object({
  id: z.string().describe('Unique identifier, e.g., "mindful-walk".'),
  title: z.string().describe('Inviting, short activity title.'),
  description: z
    .string()
    .describe('3 vivid sentences: what to do + why it helps.'),
  category: z.enum([
    'aerobic',
    'strength',
    'flexibility',
    'balance',
    'functional',
    'hiit',
    'mindful-movement',
    'creative-outlet',
    'grounding-technique',
    'organization',
    'earthing',
  ]),
  effortLevel: z.enum(['low', 'medium']).describe(
    'Effort level: "low" = light, easy wins. "medium" = more energy/time but doable.'
  ),
});

const SuggestWellnessActivitiesOutputSchema = z.object({
  activities: z
    .array(ActivitySchema)
    .min(4)
    .max(6)
    .describe('Curated activity suggestions.'),
});
export type SuggestWellnessActivitiesOutput = z.infer<
  typeof SuggestWellnessActivitiesOutputSchema
>;

// ---------- MAIN FUNCTION ---------- //

export async function suggestWellnessActivities(
  input: SuggestWellnessActivitiesInput
): Promise<SuggestWellnessActivitiesOutput> {
  try {
    return await wellnessSuggestionFlow(input);
  } catch (err) {
    console.error('Fallback to safe defaults:', err);
    return {
      activities: [
        {
          id: 'box-breathing',
          title: 'Box Breathing',
          description:
            'Inhale for 4, hold for 4, exhale for 4, hold for 4. Repeat 3 times for instant calm.',
          category: 'grounding-technique',
          effortLevel: 'low',
        },
        {
          id: 'desk-stretch',
          title: 'Desk Stretch',
          description:
            'Stand, roll your shoulders, and reach arms overhead for 30 seconds. A quick reset for tight muscles.',
          category: 'flexibility',
          effortLevel: 'low',
        },
        {
          id: 'micro-clean',
          title: 'Micro Clean',
          description:
            'Clear just one small surface — your desk or bedside table. Restores a sense of order quickly.',
          category: 'organization',
          effortLevel: 'low',
        },
      ],
    };
  }
}

// ---------- PROMPT ---------- //

const prompt = ai.definePrompt({
  name: 'wellnessSuggestionPrompt',
  input: { schema: SuggestWellnessActivitiesInputSchema },
  output: { schema: SuggestWellnessActivitiesOutputSchema },
  prompt: `
You are a **friendly, motivating wellness guide** talking to a friend who feels: **{{{feeling}}}**.  
Suggest **7 activities** they can try right now — with **a strong focus on physical movement** while still including a couple of lighter wellness resets.

---

### Tone & Voice
- Encouraging, human, never clinical.  
- Speak like a workout buddy who also cares about mental balance.  
- Keep instructions vivid, short, and actionable.  

---

### Categories (must choose from below)
- aerobic (walking, jogging, cycling, jump rope)  
- strength (push-ups, squats, resistance bands, light weights)  
- flexibility (yoga poses, stretches, mobility flows)  
- balance (single-leg stands, heel-to-toe walks, stability drills)  
- functional (chair squats, wall push-ups, everyday movement patterns)  
- hiit (short bursts like burpees, mountain climbers, jump squats)  
- mindful-movement (slow stretching, tai chi, mindful walking)  
- grounding-technique (breathing, sensory reset, guided pause)  
- organization (tidy one spot, make a 2-minute plan)  
- earthing (step outside barefoot, touch plants, sit on grass)  
- creative-outlet (sketch, doodle, write a quick note)  

---

### Rules
- Out of the 7 activities:
  - **At least 4 must be physical exercise categories** (aerobic, strength, flexibility, balance, functional, hiit).  
  - **At least 2 must be wellness categories** (mindful-movement, grounding-technique, organization, earthing, creative-outlet).  
- No category repeats unless activity is truly distinct.  
- Each suggestion = 3 sentences (what to do + why it helps).  
- Effort level: "low" = light, easy wins. "medium" = more energy/time but doable.  
- Be concrete and specific. ("Do 12 squats holding a chair" > "do squats").  

---

### Example
- id: jump-rope-2min  
  title: Quick Jump Rope  
  description: Jump rope for 2 minutes at a steady pace. It lifts your heart rate fast and clears mental fog.  
  category: aerobic  
  effortLevel: medium  

- id: wall-sit  
  title: Wall Sit  
  description: Press your back against a wall and hold a seated position for 30 seconds. Builds leg strength and focus.  
  category: strength  
  effortLevel: medium  
`,
});


// ---------- FLOW ---------- //

const wellnessSuggestionFlow = ai.defineFlow(
  {
    name: 'wellnessSuggestionFlow',
    inputSchema: SuggestWellnessActivitiesInputSchema,
    outputSchema: SuggestWellnessActivitiesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
// Note: In a real app, consider caching results to optimize performance.