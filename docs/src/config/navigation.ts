import type { CollectionEntry } from 'astro:content';

export interface NavItem {
  id: string;
  label: string;
  icon?: string;
  href?: string;
  children?: NavItem[];
}

export interface NavSection {
  id: string;
  items: NavItem[];
}

const DATA_TABLE_FEATURE_PAGES = [
  { slug: 'columns', label: 'Columns' },
  { slug: 'cell-rendering', label: 'Cell Rendering' },
  { slug: 'sorting', label: 'Sorting' },
  { slug: 'filtering', label: 'Filtering' },
  { slug: 'search', label: 'Search' },
  { slug: 'row-selection', label: 'Row Selection' },
  { slug: 'row-pinning', label: 'Row Pinning' },
  { slug: 'pagination', label: 'Pagination' },
  { slug: 'virtualization', label: 'Virtualization' },
  { slug: 'server-side-data', label: 'Server-Side Data' },
  { slug: 'toolbar-and-tools', label: 'Toolbar and Tools' },
  { slug: 'appearance', label: 'Appearance' },
  { slug: 'export-and-print', label: 'Export' }
];

export function buildNavigation(components: CollectionEntry<'components'>[] = []): NavSection[] {
  return [
    // Section 1: Home
    {
      id: 'main',
      items: [
        {
          id: 'home',
          label: 'Home',
          icon: 'home',
          href: '/'
        }
      ]
    },
    // Section 2: Guides & Resources
    {
      id: 'guides',
      items: [
        {
          id: 'designing',
          label: 'Designing',
          icon: 'hammer_screwdriver',
          children: [
            {
              id: 'design-getting-started',
              label: 'Getting Started',
              href: '/designing/getting-started/'
            },
            {
              id: 'design-color',
              label: 'Color System',
              href: '/designing/color/'
            },
            {
              id: 'design-typography',
              label: 'Typography',
              href: '/designing/typography/'
            },
            {
              id: 'design-spacing',
              label: 'Spacing',
              href: '/designing/spacing/'
            },
            {
              id: 'design-iconography',
              label: 'Iconography',
              href: '/designing/iconography/'
            },
            {
              id: 'design-layout',
              label: 'Layout',
              href: '/designing/layout/'
            }
          ]
        },
        {
          id: 'developing',
          label: 'Developing',
          icon: 'code',
          children: [
            {
              id: 'dev-getting-started',
              label: 'Getting Started',
              children: [
                {
                  id: 'dev-installation',
                  label: 'Installation',
                  href: '/developing/installation/'
                },
                { id: 'dev-usage', label: 'Usage', href: '/developing/usage/' }
              ]
            },
            {
              id: 'dev-frameworks',
              label: 'Frameworks',
              children: [
                {
                  id: 'dev-frameworks-angular',
                  label: 'Angular',
                  href: '/developing/frameworks/angular/'
                },
                {
                  id: 'dev-frameworks-blazor',
                  label: 'Blazor',
                  href: '/developing/frameworks/blazor/'
                },
                {
                  id: 'dev-frameworks-react',
                  label: 'React',
                  href: '/developing/frameworks/react/'
                },
                {
                  id: 'dev-frameworks-svelte',
                  label: 'Svelte',
                  href: '/developing/frameworks/svelte/'
                },
                {
                  id: 'dev-frameworks-vue',
                  label: 'Vue',
                  href: '/developing/frameworks/vue/'
                }
              ]
            },
            {
              id: 'dev-styling',
              label: 'Styling & Theming',
              children: [
                {
                  id: 'dev-theming',
                  label: 'Theming',
                  href: '/developing/theming/'
                },
                {
                  id: 'dev-typography',
                  label: 'Typography',
                  href: '/developing/typography/'
                },
                {
                  id: 'dev-css-only-components',
                  label: 'CSS-Only Components',
                  href: '/developing/css-only-components/'
                }
              ]
            },
            {
              id: 'dev-building-apps',
              label: 'Building Apps',
              children: [
                { id: 'dev-forms', label: 'Forms', href: '/developing/forms/' },
                {
                  id: 'dev-illustrations',
                  label: 'Illustrations',
                  href: '/developing/illustrations/'
                },
                {
                  id: 'dev-accessibility',
                  label: 'Accessibility',
                  href: '/developing/accessibility/'
                },
                {
                  id: 'dev-global-configuration',
                  label: 'Global Configuration',
                  href: '/developing/global-configuration/'
                }
              ]
            },
            {
              id: 'dev-tooling',
              label: 'Tooling',
              children: [
                {
                  id: 'dev-tailwind',
                  label: 'Tailwind CSS',
                  href: '/developing/tailwind/'
                },
                {
                  id: 'dev-sass-library',
                  label: 'Sass Library',
                  href: '/developing/sass-library/'
                },
                {
                  id: 'dev-mcp-server',
                  label: 'Forge MCP Server',
                  href: '/developing/mcp-server/'
                },
                {
                  id: 'dev-claude-code-plugin',
                  label: 'Claude Code Plugin',
                  href: '/developing/claude-code-plugin/'
                }
              ]
            }
          ]
        }
      ]
    },
    // Section 3: Reference
    {
      id: 'reference',
      items: [
        {
          id: 'components',
          label: 'Components',
          icon: 'view_dashboard_outline',
          children: [
            {
              id: 'components-overview',
              label: 'All Components',
              href: '/components/'
            },
            ...buildComponentItems(components)
          ]
        },
        {
          id: 'tokens',
          label: 'Tokens',
          icon: 'text_shadow',
          children: [
            {
              id: 'tokens-introduction',
              label: 'Introduction',
              href: '/tokens/'
            },
            { id: 'tokens-color', label: 'Color', href: '/tokens/color/' },
            {
              id: 'tokens-typography',
              label: 'Typography',
              href: '/tokens/typography/'
            },
            {
              id: 'tokens-spacing',
              label: 'Spacing',
              href: '/tokens/spacing/'
            },
            { id: 'tokens-shape', label: 'Shape', href: '/tokens/shape/' },
            { id: 'tokens-border', label: 'Border', href: '/tokens/border/' },
            {
              id: 'tokens-elevation',
              label: 'Elevation',
              href: '/tokens/elevation/'
            },
            {
              id: 'tokens-layering',
              label: 'Layering',
              href: '/tokens/layering/'
            },
            {
              id: 'tokens-animation',
              label: 'Animation',
              href: '/tokens/animation/'
            }
          ]
        },
        {
          id: 'icons',
          label: 'Icon Library',
          icon: 'shape_plus_outline',
          href: '/icons/library/'
        },
        {
          id: 'blocks',
          label: 'Blocks',
          icon: 'view_quilt',
          href: '/blocks/'
        },
        {
          id: 'data-table',
          label: 'Data Table',
          icon: 'table_large',
          children: [
            {
              id: 'data-table-overview',
              label: 'Overview',
              href: '/data-table/'
            },
            {
              id: 'data-table-getting-started',
              label: 'Getting Started',
              href: '/data-table/getting-started/'
            },
            {
              id: 'data-table-api',
              label: 'API',
              href: '/data-table/api/'
            },
            ...DATA_TABLE_FEATURE_PAGES.map(({ slug, label }) => ({
              id: `data-table-${slug}`,
              label,
              href: `/data-table/${slug}/`
            }))
          ]
        }
      ]
    },

    {
      id: 'more',
      items: [
        {
          id: 'changelog',
          label: 'Changelog',
          icon: 'history',
          href: '/changelog/'
        },
        {
          id: 'blog',
          label: 'Blog',
          icon: 'newspaper_variant_outline',
          href: '/blog/'
        }
      ]
    }
  ];
}

function buildComponentItems(components: CollectionEntry<'components'>[]): NavItem[] {
  return components
    .toSorted((a, b) => a.data.title.localeCompare(b.data.title))
    .map(c => ({
      id: `component-${c.id}`,
      label: c.data.title,
      href: `/components/${c.id}/usage/`
    }));
}
