import { defineCollection, reference, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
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
    category: z.enum(categoryIds),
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

const labsCollection = defineCollection({
  loader: glob({
    pattern: '*/usage.mdx',
    base: './src/content/labs',
    generateId: ({ entry }) => entry.replace(/\/usage\.mdx$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(['experimental', 'beta']).default('experimental'),
    source: z.enum(['lab', 'core', 'block']).default('lab'),
    category: z.enum(categoryIds),
    storybookId: z.string().optional(),
    playgroundHeight: z.string().optional(),
    figmaUrl: z.string().url().optional(),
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

const labsAccessibilityCollection = defineCollection({
  loader: glob({
    pattern: '*/accessibility.mdx',
    base: './src/content/labs',
    generateId: ({ entry }) => entry.replace(/\/accessibility\.mdx$/, ''),
  }),
  schema: z.object({}),
});

const labsInstallationCollection = defineCollection({
  loader: glob({
    pattern: '*/installation.mdx',
    base: './src/content/labs',
    generateId: ({ entry }) => entry.replace(/\/installation\.mdx$/, ''),
  }),
  schema: z.object({}),
});

const pagesCollection = defineCollection({
  loader: glob({
    pattern: ['**/*.mdx', '!components/**', '!labs/**', '!blog/**'],
    base: './src/content',
    generateId: ({ entry }) => entry.replace(/(\/index)?\.mdx$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    status: z.enum(['stable', 'experimental']).default('stable'),
  }),
});

// Posts live at src/content/blog/YYYY-MM-DD-slug/index.mdx. The folder name
// sets both the publish date and the URL (/blog/YYYY/MM/DD/slug/), matching
// the retired Docusaurus blog so old links keep working.
const blogCollection = defineCollection({
  loader: glob({
    pattern: '*/index.mdx',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/^(\d{4})-(\d{2})-(\d{2})-(.+)\/index\.mdx$/, '$1/$2/$3/$4'),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      authors: z.array(reference('authors')).min(1),
      image: image().optional(),
      imageAlt: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

const authorsCollection = defineCollection({
  loader: file('src/content/blog/authors.yml'),
  schema: z.object({
    name: z.string(),
    title: z.string(),
    url: z.url().optional(),
    imageUrl: z.url().optional(),
  }),
});

export const collections = {
  pages: pagesCollection,
  blog: blogCollection,
  authors: authorsCollection,
  components: componentsCollection,
  accessibility: accessibilityCollection,
  installation: installationCollection,
  labs: labsCollection,
  labsAccessibility: labsAccessibilityCollection,
  labsInstallation: labsInstallationCollection,
};
