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

const stageId = z.enum(['start', 'plan', 'slice', 'build', 'review', 'qa', 'ship', 'learn']);
const setupStep = z.strictObject({ what: z.string(), checkpoint: z.string().optional() });
const stageBase = { id: stageId, name: z.string(), why: z.string(), file: z.string() };
const toolBase = {
  name: z.string(),
  what: z.string(),
  setup: z.enum(['solo', 'team', 'both']),
};

// Strict where a field is optional: a typo in its name would otherwise drop it without an error.
const workflowSchema = z.object({
  title: z.string(),
  lede: z.string(),
  numbers: z.object({
    caption: z.string(),
    measured: z.iso.date(),
    items: z.array(z.object({ value: z.string(), label: z.string(), context: z.string() })),
  }),
  loop: z.object({
    title: z.string(),
    returnLine: z.string(),
    stages: z.array(
      z.union([
        z.strictObject({
          ...stageBase,
          ...setupStep.shape,
          limits: z.object({ solo: z.string(), team: z.string() }).optional(),
        }),
        z.strictObject({ ...stageBase, solo: setupStep, team: setupStep }),
      ]),
    ),
    overLimit: z.object({
      title: z.string(),
      cases: z.array(z.strictObject({ label: z.string(), pr: z.int().positive().optional() })),
      note: z.string(),
    }),
  }),
  example: z.object({
    title: z.string(),
    pr: z.int().positive(),
    label: z.string(),
    entries: z.array(
      z.strictObject({
        stage: stageId,
        result: z.enum(['passed', 'failed']).optional(),
        text: z.string(),
      }),
    ),
    links: z.array(z.object({ label: z.string(), file: z.string() })),
  }),
  gates: z.object({
    title: z.string(),
    lede: z.string(),
    checks: z.array(z.object({ id: z.string(), label: z.string() })),
    always: z.array(z.string()),
    presets: z.array(
      z.object({
        label: z.string(),
        level: z.string(),
        size: z.string(),
        codeReview: z.enum(['low', 'medium', 'high']),
        runs: z.array(z.string()).min(1),
      }),
    ),
  }),
  team: z.object({
    title: z.string(),
    lede: z.string(),
    jobs: z.array(z.object({ job: z.string(), command: z.string(), what: z.string() })),
    note: z.string(),
  }),
  ladder: z.object({
    title: z.string(),
    lede: z.string(),
    rungs: z.array(z.object({ name: z.string(), example: z.string(), pr: z.int().positive() })),
  }),
  toolbox: z.object({
    title: z.string(),
    lede: z.string(),
    groups: z.array(
      z.object({
        name: z.string(),
        tools: z.array(
          z.discriminatedUnion('origin', [
            z.strictObject({
              ...toolBase,
              origin: z.literal('mine'),
              file: z.string().optional(),
            }),
            z.strictObject({ ...toolBase, origin: z.literal('adopted'), url: z.httpUrl() }),
          ]),
        ),
      }),
    ),
  }),
  home: z.object({
    title: z.string(),
    lines: z.array(z.string()),
    legend: z.string(),
    link: z.string(),
  }),
});

const workflow = defineSingleton({
  name: 'workflow',
  filePath: 'content/workflow.yaml',
  parser: 'yaml',
  schema: workflowSchema,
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
  content: [profile, workflow, caseStudies],
});
