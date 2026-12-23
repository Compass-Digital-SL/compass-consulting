import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const collections = {
  insights: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/insights' }),
    schema: z.object({
      title: z.string(),
      summary: z.string(),
      category: z.string(),
      date: z.coerce.date(),
      author: z.string(),
      image: z.string(),
      alt: z.string(),
      service: z.string(),
      sample: z.boolean().default(true), // shows the "sample article" note
      lead: z.boolean().default(false),  // the feature on the insights pages
    }),
  }),
};
