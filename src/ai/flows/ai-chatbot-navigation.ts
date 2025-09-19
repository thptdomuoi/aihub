'use server';

/**
 * @fileOverview This file defines a Genkit flow for AI chatbot navigation assistance.
 *
 * The flow allows users to ask the AI chatbot to navigate them to specific sections of the website.
 * - aiChatbotNavigation - A function that handles the navigation request.
 * - AIChatbotNavigationInput - The input type for the aiChatbotNavigation function.
 * - AIChatbotNavigationOutput - The return type for the aiChatbotNavigation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatbotNavigationInputSchema = z.object({
  query: z
    .string()
    .describe('The user query requesting navigation to a specific page.'),
});
export type AIChatbotNavigationInput = z.infer<typeof AIChatbotNavigationInputSchema>;

const AIChatbotNavigationOutputSchema = z.object({
  navigationResult: z
    .string()
    .describe(
      'A string indicating the action to take. Should be a relative URL to redirect the user to if navigation is requested.'
    ),
});
export type AIChatbotNavigationOutput = z.infer<typeof AIChatbotNavigationOutputSchema>;

export async function aiChatbotNavigation(input: AIChatbotNavigationInput): Promise<AIChatbotNavigationOutput> {
  return aiChatbotNavigationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiChatbotNavigationPrompt',
  input: {schema: AIChatbotNavigationInputSchema},
  output: {schema: AIChatbotNavigationOutputSchema},
  prompt: `You are a navigation assistant for the Đỗ Mười High School website. The user will ask you to navigate them to a page, and you should respond with the relative URL of the page. Here are the available pages:

- Home: /
- Grades: /grades
- News: /news
- Events: /events
- Staff Directory: /staff-directory

If the user asks a question that is not related to navigation, respond with "unknown".

For example, if the user says "Take me to the news page", you should respond with "/news".

If the user says "Go to the events page", you should respond with "/events".

If the user says "Show my grades", you should respond with "/grades".

If the user says "What is the school's address?", you should respond with "unknown".

User Query: {{{query}}}`,
});

const aiChatbotNavigationFlow = ai.defineFlow(
  {
    name: 'aiChatbotNavigationFlow',
    inputSchema: AIChatbotNavigationInputSchema,
    outputSchema: AIChatbotNavigationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

