import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { google } from '@ai-sdk/google';

export default {
  targets: [
    {
      engine: web(),
      app: { url: 'https://freddiefujiwara.com', identity: 'explore-daily' },
    },
  ],
  agents: {
    default: {
      model: google(process.env.E2E_MODEL ?? 'gemini-2.5-flash'),
      maxSteps: 12,
      maxModelCalls: 30,
    },
  },
} satisfies E2EConfig;
