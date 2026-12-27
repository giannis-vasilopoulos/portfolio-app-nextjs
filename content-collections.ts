import { defineCollection, defineConfig, defineSingleton } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import remarkGfm from 'remark-gfm';
import { z } from 'zod';

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'YYYY-MM');

// Optional fields are canvas placeholders: they become required when the page that shows them ships.
const profileSchema = z.object({
  name: z.string(),
  role: z.string(),
  headline: z.string(),
  // A phrase inside `headline` that the hero shows in brand ink.
  headlineHighlight: z.string().optional(),
  since: yearMonth,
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
        from: yearMonth,
        to: yearMonth.optional(),
        role: z.string(),
        company: z.string(),
        outcome: z.string(),
        homeOutcome: z.string().optional(),
        logo: z.enum(['nvisionist', 'better-collective', 'vodafone', 'nelios']).optional(),
      }),
    )
    .optional(),
  education: z
    .array(
      z.object({ from: yearMonth, to: yearMonth, degree: z.string(), institution: z.string() }),
    )
    .optional(),
  languages: z.array(z.object({ name: z.string(), level: z.string() })).optional(),
  contactNote: z.string().optional(),
  metrics: z
    .array(z.object({ value: z.string(), label: z.string(), context: z.string().optional() }))
    .max(4)
    .optional(),
  cv: z.object({ updated: z.iso.date(), size: z.string() }),
});

const profile = defineSingleton({
  name: 'profile',
  filePath: 'content/profile.yaml',
  parser: 'yaml',
  schema: profileSchema,
});

const caseStudies = defineCollection({
  name: 'caseStudies',
  directory: 'content/case-studies',
  include: '*.mdx',
  schema: z.object({
    title: z.string(),
    fig: z.int().positive(),
    year: z.int(),
    role: z.string().optional(),
    outcome: z.string(),
    deck: z.string(),
    tldr: z.string().optional(),
    team: z.string().optional(),
    timeline: z.object({ start: z.string(), end: z.string().optional() }).optional(),
    tech: z.array(z.string()).min(1),
    category: z.enum(['Architecture', 'Performance', 'Design systems', 'AI interfaces']),
    draft: z.boolean().default(false),
    content: z.string(),
  }),
  transform: async (document, context) => ({
    ...document,
    // oxlint-disable-next-line no-underscore-dangle -- _meta is content-collections' public file metadata
    slug: document._meta.path,
    mdx: await compileMDX(context, document, { remarkPlugins: [remarkGfm] }),
  }),
});

export default defineConfig({
  content: [profile, caseStudies],
});
