import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      // The default model to use for generation requests.
      models: ['gemini-2.0-flash'],
    }),
  ],
});
