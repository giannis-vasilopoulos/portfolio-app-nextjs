import { defineConfig, defineSingleton } from '@content-collections/core';
import { z } from 'zod';

const profile = defineSingleton({
  name: 'profile',
  filePath: 'content/profile.yaml',
  parser: 'yaml',
  schema: z.object({
    name: z.string(),
    role: z.string(),
  }),
});

export default defineConfig({
  content: [profile],
});
