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
    /** The day the guide was first written; the day of publishing once the site is public. */
    published: z.coerce.date(),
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

// One industry page per trade (/for/<id>/). The file name is the last part of the trade's path
// in TRADES (src/data/nav.ts); every word of the page lives in the front matter.
const industries = defineCollection({
  loader: glob({ base: './src/content/industries', pattern: '*.md' }),
  schema: z.object({
    /** The <title> without the brand; with " | NaradWa" added it stays within 60 characters. */
    title: z.string().refine((t) => (t + BRAND_SUFFIX).length <= 60, {
      message: 'title plus " | NaradWa" must be at most 60 characters',
    }),
    h1: z.string().min(1),
    /** The line under the h1, and the meta description unless metaDescription is given: 50 to 160 characters, at most 20 words. */
    description: z
      .string()
      .min(50)
      .max(160)
      .refine((d) => d.split(/\s+/).length <= 20, { message: 'description must be at most 20 words' }),
    /** Optional: what search results show, where the line under the h1 does not name WhatsApp. */
    metaDescription: z.string().min(120).max(160).optional(),
    /** The page's short name: it goes into the typed WhatsApp message, e.g. "Distributors page". */
    waLabel: z.string().endsWith(' page'),
    /** The trade as it reads inside a sentence, e.g. "distributors", "CA firms". */
    who: z.string().min(1),
    order: z.number(),
    /** The trade's own words for its pain. */
    pain: z.array(z.string().min(1)).min(2).max(4),
    /** The line under the example's heading: what the chat shows, at most 20 words. */
    exampleNote: z.string().refine((d) => d.split(/\s+/).length <= 20, { message: 'at most 20 words' }),
    /** The example chat. Hinglish bubbles carry lang: hi-Latn. */
    chat: z
      .array(
        z.object({
          from: z.enum(['customer', 'us']),
          who: z.string().optional(),
          text: z.string().min(1),
          lang: z.literal('hi-Latn').optional(),
        }),
      )
      .min(2),
    features: z.array(z.object({ title: z.string(), text: z.string(), icon: z.string() })).min(3).max(4),
    /** Only where the research describes a group habit for the trade. */
    groups: z.string().optional(),
  }),
});

export const collections = { guides, industries };
