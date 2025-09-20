/**
 * @fileoverview This file configures and exports the Genkit AI instance.
 */
'use server';

import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {genkitEval} from '@genkit-ai/eval';

if (!process.env.GENKIT_ENV) {
  // We are running in a serverless environment, so we need to
  // configure the plugin with a project ID and credentials.
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiVersion: 'v1beta',
    }),
    genkitEval({
      judge: 'googleai/gemini-1.5-flash-latest',
      metrics: ['reasoning', 'accuracy'],
      embedder: 'googleai/embedding-004',
    }),
  ],
  logSinks: [
    // In a serverless environment, we don't need to log to a file.
    // The logs will be available in the hosting provider's console.
  ],
  enableTracing: true,
  flowStateStore: 'firebase',
  traceStore: 'firebase',
});
