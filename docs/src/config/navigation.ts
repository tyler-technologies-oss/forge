import type { CollectionEntry } from "astro:content";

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

export function buildNavigation(
  components: CollectionEntry<"components">[] = [],
  labs: CollectionEntry<"labs">[] = [],
): NavSection[] {
  return [
    // Section 1: Home
    {
      id: "main",
      items: [
        {
          id: "home",
          label: "Home",
          icon: "home",
          href: "/",
        },
      ],
    },
    // Section 2: Guides & Resources
    {
      id: "guides",
      items: [
        {
          id: "designing",
          label: "Designing",
          icon: "hammer_screwdriver",
          children: [
            {
              id: "design-getting-started",
              label: "Getting Started",
              href: "/designing/getting-started/",
            },
            {
              id: "design-color",
              label: "Color System",
              href: "/designing/color/",
            },
            {
              id: "design-typography",
              label: "Typography",
              href: "/designing/typography/",
            },
            {
              id: "design-spacing",
              label: "Spacing",
              href: "/designing/spacing/",
            },
            {
              id: "design-motion",
              label: "Motion",
              href: "/designing/motion/",
            },
            {
              id: "design-iconography",
              label: "Iconography",
              href: "/designing/iconography/",
            },
            {
              id: "design-layout",
              label: "Layout",
              href: "/designing/layout/",
            },
            {
              id: "design-ux-writing",
              label: "UX Writing",
              children: [
                {
                  id: "design-ux-writing-overview",
                  label: "Overview",
                  href: "/designing/ux-writing/",
                },
                {
                  id: "design-ux-writing-voice-and-tone",
                  label: "Voice and Tone",
                  href: "/designing/ux-writing/voice-and-tone/",
                },
                {
                  id: "design-ux-writing-common-messages",
                  label: "Common Messages",
                  href: "/designing/ux-writing/common-messages/",
                },
                {
                  id: "design-ux-writing-punctuation",
                  label: "Punctuation",
                  href: "/designing/ux-writing/punctuation/",
                },
                {
                  id: "design-ux-writing-dates-and-times",
                  label: "Dates and Times",
                  href: "/designing/ux-writing/dates-and-times/",
                },
                {
                  id: "design-ux-writing-data-formats",
                  label: "Data Formats",
                  href: "/designing/ux-writing/data-formats/",
                },
                {
                  id: "design-ux-writing-terminology",
                  label: "Terminology",
                  href: "/designing/ux-writing/terminology/",
                },
                {
                  id: "design-ux-writing-glossary",
                  label: "Glossary",
                  href: "/designing/ux-writing/glossary/",
                },
                {
                  id: "design-ux-writing-sweeps",
                  label: "UX Writing Sweeps",
                  href: "/designing/ux-writing/sweeps/",
                },
              ],
            },
          ],
        },
        {
          id: "developing",
          label: "Developing",
          icon: "code",
          children: [
            {
              id: "dev-getting-started",
              label: "Getting Started",
              children: [
                {
                  id: "dev-installation",
                  label: "Installation",
                  href: "/developing/installation/",
                },
                { id: "dev-usage", label: "Usage", href: "/developing/usage/" },
              ],
            },
            {
              id: "dev-frameworks",
              label: "Frameworks",
              children: [
                {
                  id: "dev-frameworks-angular",
                  label: "Angular",
                  href: "/developing/frameworks/angular/",
                },
                {
                  id: "dev-frameworks-blazor",
                  label: "Blazor",
                  href: "/developing/frameworks/blazor/",
                },
                {
                  id: "dev-frameworks-react",
                  label: "React",
                  href: "/developing/frameworks/react/",
                },
                {
                  id: "dev-frameworks-svelte",
                  label: "Svelte",
                  href: "/developing/frameworks/svelte/",
                },
                {
                  id: "dev-frameworks-vue",
                  label: "Vue",
                  href: "/developing/frameworks/vue/",
                },
              ],
            },
            {
              id: "dev-styling",
              label: "Styling & Theming",
              children: [
                {
                  id: "dev-theming",
                  label: "Theming",
                  href: "/developing/theming/",
                },
                {
                  id: "dev-typography",
                  label: "Typography",
                  href: "/developing/typography/",
                },
                {
                  id: "dev-css-only-components",
                  label: "CSS-Only Components",
                  href: "/developing/css-only-components/",
                },
              ],
            },
            {
              id: "dev-building-apps",
              label: "Building Apps",
              children: [
                { id: "dev-forms", label: "Forms", href: "/developing/forms/" },
                {
                  id: "dev-illustrations",
                  label: "Illustrations",
                  href: "/developing/illustrations/",
                },
                {
                  id: "dev-accessibility",
                  label: "Accessibility",
                  href: "/developing/accessibility/",
                },
                {
                  id: "dev-global-configuration",
                  label: "Global Configuration",
                  href: "/developing/global-configuration/",
                },
              ],
            },
            {
              id: "dev-tooling",
              label: "Tooling",
              children: [
                {
                  id: "dev-tailwind",
                  label: "Tailwind CSS",
                  href: "/developing/tailwind/",
                },
                {
                  id: "dev-sass-library",
                  label: "Sass Library",
                  href: "/developing/sass-library/",
                },
                {
                  id: "dev-mcp-server",
                  label: "Forge MCP Server",
                  href: "/developing/mcp-server/",
                },
                {
                  id: "dev-claude-code-plugin",
                  label: "Claude Code Plugin",
                  href: "/developing/claude-code-plugin/",
                },
              ],
            },
          ],
        },
      ],
    },
    // Section 3: Reference
    {
      id: "reference",
      items: [
        {
          id: "components",
          label: "Components",
          icon: "view_dashboard_outline",
          children: [
            {
              id: "components-overview",
              label: "All Components",
              href: "/components/",
            },
            ...buildComponentItems(components),
          ],
        },
        {
          id: "labs",
          label: "Labs",
          icon: "flask",
          children: [
            {
              id: "labs-overview",
              label: "Overview",
              href: "/labs/",
            },
            ...buildLabItems(labs),
          ],
        },
        {
          id: "tokens",
          label: "Tokens",
          icon: "text_shadow",
          children: [
            {
              id: "tokens-introduction",
              label: "Introduction",
              href: "/tokens/",
            },
            { id: "tokens-color", label: "Color", href: "/tokens/color/" },
            {
              id: "tokens-typography",
              label: "Typography",
              href: "/tokens/typography/",
            },
            {
              id: "tokens-spacing",
              label: "Spacing",
              href: "/tokens/spacing/",
            },
            { id: "tokens-shape", label: "Shape", href: "/tokens/shape/" },
            { id: "tokens-border", label: "Border", href: "/tokens/border/" },
            {
              id: "tokens-elevation",
              label: "Elevation",
              href: "/tokens/elevation/",
            },
            {
              id: "tokens-layering",
              label: "Layering",
              href: "/tokens/layering/",
            },
            {
              id: "tokens-animation",
              label: "Animation",
              href: "/tokens/animation/",
            },
          ],
        },
        {
          id: "icons",
          label: "Icon Library",
          icon: "shape_plus_outline",
          href: "/icons/library/",
        },
        {
          id: "blocks",
          label: "Blocks",
          icon: "view_quilt",
          href: "/blocks/",
        },
      ],
    },

    {
      id: "more",
      items: [
        {
          id: "changelog",
          label: "Changelog",
          icon: "history",
          href: "/changelog/",
        },
        {
          id: "blog",
          label: "Blog",
          icon: "newspaper_variant_outline",
          href: "/blog/",
        },
      ],
    },
  ];
}

function buildComponentItems(
  components: CollectionEntry<"components">[],
): NavItem[] {
  return components
    .toSorted((a, b) => a.data.title.localeCompare(b.data.title))
    .map((c) => ({
      id: `component-${c.id}`,
      label: c.data.title,
      href: `/components/${c.id}/usage/`,
    }));
}

function buildLabItems(labs: CollectionEntry<"labs">[]): NavItem[] {
  return labs
    .toSorted((a, b) => a.data.title.localeCompare(b.data.title))
    .map((c) => ({
      id: `lab-${c.id}`,
      label: c.data.title,
      href: `/labs/${c.id}/usage/`,
    }));
}
