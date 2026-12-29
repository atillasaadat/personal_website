import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(), // shown beside the date when set
    cover: z.string().optional(),
    tags: z.array(z.string()).default([]),
    highlight: z.string().optional(), // award/recognition callout shown on cards
    // link the highlight points to: a full URL (opens in a new tab) or an
    // on-site path like /post/<slug>/ (navigates normally)
    highlightHref: z.union([z.string().url(), z.string().regex(/^\/(?!\/)/)]).optional(),
  }),
});

export const collections = { posts };
