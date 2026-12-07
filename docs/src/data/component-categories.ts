/**
 * Component categories, in display order. Used by the sidenav and the components
 * index page. A component's category comes from the `@category` tag in its class
 * JSDoc, which is exposed through the Custom Elements Manifest.
 */
export const categories = {
  actions: "Actions",
  forms: "Forms",
  navigation: "Navigation",
  layout: "Layout",
  feedback: "Feedback",
  data: "Data",
  utilities: "Utilities",
  extended: "Extended",
} as const;

export type Category = keyof typeof categories;

export const categoryIds = Object.keys(categories) as [Category, ...Category[]];

export const isCategory = (value: string): value is Category => value in categories;

export const categoryIcons: Record<Category, string> = {
  actions: "cursor_default_click",
  forms: "form_textbox",
  navigation: "compass_outline",
  layout: "view_quilt",
  feedback: "message_alert_outline",
  data: "table_large",
  utilities: "toolbox",
  extended: "view_grid_plus",
};
