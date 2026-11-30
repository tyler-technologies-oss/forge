export const COMPONENT_TABS = [
  { id: "usage", label: "Usage" },
  { id: "api", label: "API" },
  { id: "playground", label: "Playground", wide: true, indexed: false },
  { id: "accessibility", label: "Accessibility" },
] as const;

export type ComponentTabId = (typeof COMPONENT_TABS)[number]["id"];

export interface ComponentTab {
  id: ComponentTabId;
  label: string;
  wide?: boolean;
  indexed?: boolean;
}

export const DEFAULT_COMPONENT_TAB: ComponentTabId = "usage";

const tabs: readonly ComponentTab[] = COMPONENT_TABS;

export const getComponentTabs = (hasPlayground: boolean): ComponentTab[] =>
  tabs.filter(({ id }) => id !== "playground" || hasPlayground);

export const getComponentTab = (id: ComponentTabId): ComponentTab => tabs.find((tab) => tab.id === id)!;

export const isComponentTabIndexed = (id: ComponentTabId): boolean => getComponentTab(id).indexed !== false;
