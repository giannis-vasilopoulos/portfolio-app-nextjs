import { defineConfig, defineSingleton } from '@content-collections/core';
import { z } from 'zod';

// Optional fields are canvas placeholders: they become required when the page that shows them ships.
const profileSchema = z.object({
  name: z.string(),
  role: z.string(),
  headline: z.string(),
  since: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'YYYY-MM'),
  bio: z.string(),
  links: z.object({ website: z.httpUrl(), github: z.httpUrl(), linkedin: z.httpUrl() }),
  stack: z.array(
    z.object({
      group: z.string(),
      items: z.array(z.string()).min(1),
      depth: z.string().optional(),
    }),
  ),
  location: z.string().optional(),
  email: z.email().optional(),
  calLink: z.httpUrl().optional(),
  availability: z
    .object({ roleType: z.string(), location: z.string(), from: z.string() })
    .optional(),
  experience: z
    .array(
      z.object({
        from: z.string(),
        to: z.string().optional(),
        role: z.string(),
        company: z.string(),
        outcome: z.string(),
        logo: z.string().optional(),
      }),
    )
    .optional(),
  cv: z.object({ updated: z.string(), size: z.string() }).optional(),
});

const profile = defineSingleton({
  name: 'profile',
  filePath: 'content/profile.yaml',
  parser: 'yaml',
  schema: profileSchema,
});

export default defineConfig({
  content: [profile],
});
