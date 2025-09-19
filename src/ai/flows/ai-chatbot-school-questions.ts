'use server';
/**
 * @fileOverview AI chatbot flow that answers questions about the school.
 *
 * - answerSchoolQuestion - A function that answers user questions about the school.
 * - AnswerSchoolQuestionInput - The input type for the answerSchoolQuestion function.
 * - AnswerSchoolQuestionOutput - The return type for the answerSchoolQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerSchoolQuestionInputSchema = z.object({
  question: z.string().describe('The question about the school.'),
});
export type AnswerSchoolQuestionInput = z.infer<typeof AnswerSchoolQuestionInputSchema>;

const AnswerSchoolQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerSchoolQuestionOutput = z.infer<typeof AnswerSchoolQuestionOutputSchema>;

export async function answerSchoolQuestion(input: AnswerSchoolQuestionInput): Promise<AnswerSchoolQuestionOutput> {
  return answerSchoolQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerSchoolQuestionPrompt',
  input: {schema: AnswerSchoolQuestionInputSchema},
  output: {schema: AnswerSchoolQuestionOutputSchema},
  prompt: `You are an AI chatbot for THPT Đỗ Mười. Answer the following question about the school:

Question: {{{question}}}

Answer: `,
});

const answerSchoolQuestionFlow = ai.defineFlow(
  {
    name: 'answerSchoolQuestionFlow',
    inputSchema: AnswerSchoolQuestionInputSchema,
    outputSchema: AnswerSchoolQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
