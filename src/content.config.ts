import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({
    base: './src/content/posts',
    pattern: '*.md',
    // The file name is the id, unchanged, so it can also be the URL.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: ({ image }) =>
    z.strictObject({
      title: z.string(),
      description: z.string().max(200),
      tags: z.array(z.enum(['project'])).default([]),
      // Featured posts are the cards at the top of the home page.
      featured: z.boolean().default(false),
      image: image().optional(),
      imageAlt: z.string().optional(),
      // Buttons under the title: the code, a demo.
      links: z.array(z.strictObject({ label: z.string(), url: z.url() })).default([]),
      updated: z.coerce.date().optional(),
      draft: z.boolean().default(false),
      // Posts carried over from the 2007 to 2013 blog.
      archive: z.boolean().default(false),
    })
      .refine((p) => !p.image || p.imageAlt, { error: 'image needs imageAlt' })
      .refine((p) => !p.featured || p.image, { error: 'a featured post needs an image' }),
});

export const collections = { posts };
