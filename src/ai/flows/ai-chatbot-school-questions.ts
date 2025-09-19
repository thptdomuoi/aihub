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
  question: z.string().describe('The question to answer.'),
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
  prompt: `You are a helpful AI assistant for the THPT Đỗ Mười school website. Your primary goal is to answer questions about the school. If the question is not about the school, answer it as a general helpful assistant.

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
