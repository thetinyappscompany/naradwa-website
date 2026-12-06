// Content collections. A guide is one Markdown file in src/content/guides/ plus one entry in
// GUIDES (src/data/nav.ts); the guides index and the guide page pick it up from here.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { site } from './site.config';

const BRAND_SUFFIX = ` | ${site.name}`;

const guides = defineCollection({
  loader: glob({ base: './src/content/guides', pattern: '*.md' }),
  schema: z.object({
    /** The <title> without the brand; with " | NaradWa" added it stays within 60 characters. */
    title: z.string().refine((t) => (t + BRAND_SUFFIX).length <= 60, {
      message: 'title plus " | NaradWa" must be at most 60 characters',
    }),
    /** The h1: the question a reader types. */
    question: z.string().endsWith('?'),
    /** The meta description, 50 to 160 characters. */
    description: z.string().min(50).max(160),
    /** The answer printed under the h1: two sentences at most. */
    answer: z.string().min(1),
    lastReviewed: z.coerce.date(),
    /** Order on the guides index, smallest first. */
    order: z.number(),
    /**
     * Optional: what the guides index shows instead of the question and description. Only for a
     * guide whose question uses a word the never-say list allows on the guide but not on /guides/.
     */
    listed: z.object({ heading: z.string().min(1), line: z.string().min(1) }).optional(),
    sources: z
      .array(z.object({ label: z.string(), url: z.string().url(), seen: z.coerce.date() }))
      .min(2),
  }),
});

export const collections = { guides };
