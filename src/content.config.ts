import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: ['**/[^_]*.(md|mdx)'], base: './src/docs' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.date(),
    description: z.string(),
    author: z.string(),
    image: z
      .object({
        url: z.string(),
        alt: z.string(),
      })
      .optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const fieldNoteLeadAsset = z.object({
  url: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  display: z.enum(['inline', 'wide', 'full-bleed', 'gallery']).optional(),
});

const fieldNoteResultPreview = z.object({
  title: z.string(),
  description: z.string().optional(),
  items: z.array(z.string()).max(4).optional(),
});

const fieldNoteFormat = z.enum(['tutorial', 'playbook', 'reference', 'case-study', 'essay']);
const fieldNoteTopic = z.enum([
  'agent',
  'prompt',
  'workflow',
  'automation',
  'frontend',
  'knowledge-base',
  'design-system',
  'motion',
  'deployment',
]);
const fieldNoteLevel = z.enum(['starter', 'intermediate', 'advanced']);

const fieldNotes = defineCollection({
  loader: glob({ pattern: ['**/[^_]*.(md|mdx)'], base: './src/field-notes' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.date(),
    description: z.string(),
    author: z.string(),
    access: z.enum(['public', 'preview', 'member', 'private']).optional(),
    format: fieldNoteFormat.optional(),
    topic: fieldNoteTopic.optional(),
    level: fieldNoteLevel.optional(),
    project: z.enum(['website', 'knowledge-base', 'agent-framework', 'digital-human', 'general']).optional(),
    layout: z.enum(['essay', 'case-study', 'process-note', 'visual-note']).optional(),
    heroStyle: z.enum(['title-only', 'split-note', 'image-band']).optional(),
    toc: z.boolean().optional(),
    featured: z.boolean().optional(),
    summary: z.string().optional(),
    readTime: z.number().int().positive().optional(),
    takeaways: z.array(z.string()).max(4).optional(),
    learningPath: z.array(z.string()).max(6).optional(),
    prerequisites: z.array(z.string()).max(6).optional(),
    outcomes: z.array(z.string()).max(4).optional(),
    resultPreview: fieldNoteResultPreview.optional(),
    image: fieldNoteLeadAsset.optional(),
    source: z
      .object({
        provider: z.enum(['yuque', 'manual']).optional(),
        docId: z.string().optional(),
        docPath: z.string().optional(),
        originalUrl: z.string().optional(),
        updatedAt: z.date().optional(),
        importedAt: z.date().optional(),
      })
      .optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const collections = { docs, fieldNotes };
