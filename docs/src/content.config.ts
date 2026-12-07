import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { categoryIds } from './data/component-categories';

const componentsCollection = defineCollection({
  loader: glob({
    pattern: '*/usage.mdx',
    base: './src/content/components',
    generateId: ({ entry }) => entry.replace(/\/usage\.mdx$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(['stable', 'beta', 'deprecated', 'planned']).default('stable'),
    source: z.enum(['core', 'block']).default('core'),
    // Only for pages with no element of the same name; otherwise the class JSDoc `@category` is used.
    category: z.enum(categoryIds).optional(),
    storybookId: z.string().optional(),
    playgroundHeight: z.string().optional(),
    figmaUrl: z.string().url().optional(),
    // More elements for the API tab, by slug (tag name without `forge-`).
    // `apiElements` get a full reference after the page's own element;
    // `apiElementSummary` lists elements with little API in one table.
    apiElements: z.array(z.string()).optional(),
    apiElementSummary: z
      .object({
        title: z.string(),
        description: z.string().optional(),
        elements: z.array(z.string()),
      })
      .optional(),
  }),
});

// Sibling per-component accessibility docs, co-located with usage.mdx under the
// same slug folder (src/content/components/<slug>/accessibility.mdx). Most
// components don't have one yet — the accessibility tab falls back to a
// "coming soon" placeholder when getEntry() finds nothing.
const accessibilityCollection = defineCollection({
  loader: glob({
    pattern: '*/accessibility.mdx',
    base: './src/content/components',
    generateId: ({ entry }) => entry.replace(/\/accessibility\.mdx$/, ''),
  }),
  schema: z.object({}),
});

const installationCollection = defineCollection({
  loader: glob({
    pattern: '*/installation.mdx',
    base: './src/content/components',
    generateId: ({ entry }) => entry.replace(/\/installation\.mdx$/, ''),
  }),
  schema: z.object({}),
});

const pagesCollection = defineCollection({
  loader: glob({
    pattern: ['**/*.mdx', '!components/**'],
    base: './src/content',
    generateId: ({ entry }) => entry.replace(/(\/index)?\.mdx$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    status: z.enum(['stable', 'experimental']).default('stable'),
  }),
});

export const collections = {
  pages: pagesCollection,
  components: componentsCollection,
  accessibility: accessibilityCollection,
  installation: installationCollection,
};
