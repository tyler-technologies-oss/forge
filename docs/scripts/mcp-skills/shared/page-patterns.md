# Forge page patterns

Most screens are one of these patterns. Pick the closest, start from its block, and change the content rather than the structure. Fetch a block with `get_forge_blocks(blockId: "…")`. For the full layout rules, read `get_forge_guidance(topic: "design/layout")`.

| Pattern                     | Use it for                                                                  | Start from                                                                    |
| --------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| App shell                   | Any new app: app bar, navigation drawer and body                            | `application-layout/basic/basic`                                              |
| App shell, mini navigation  | Data-heavy screens that need the width                                      | `application-layout/mini-nav/mini-nav`                                        |
| App shell, context switcher | Apps scoped to an organization, facility or account                         | `application-layout/compact-context-switcher/compact-context-switcher`        |
| Tabbed page                 | Several views of the same object under one title                            | `application-layout/basic-layout-with-tabs/basic-layout-with-tabs`            |
| Data table with filters     | Searching and filtering a list of records                                   | `application-layout/table-with-filters/table-with-filters`                    |
| Table with row details      | Inspecting a row without leaving the list                                   | `application-layout/table-with-detail-sidesheet/table-with-detail-sidesheet`  |
| Server-driven table         | Sorting, search and paging handled by an API, with loading and empty states | `tables/server-side/server-side`                                              |
| Detail page                 | One record, opened from a list, with related records below                  | `application-layout/detail-page/detail-page`                                  |
| Master-detail               | A list and the selected item's details, scrolling independently             | `application-layout/dual-scroll/dual-scroll`                                  |
| Short form                  | Creating or editing a record with a handful of fields                       | `forms/add-user/add-user`                                                     |
| Long form                   | Many fields in titled sections on a 6-column grid                           | `forms/complex-form-with-grouped-sections/complex-form-with-grouped-sections` |
| Sign-in                     | A centered authentication card                                              | `forms/login/login`                                                           |
| Public landing page         | Citizen-facing home pages inside an app shell                               | `application-layout/landing-page/landing-page`                                |

## Dashboards

There's no single dashboard block. Build one from the app shell with a responsive grid of cards:

- an auto-fill grid of about 320px per card, with a `--forge-spacing-medium` gap
- one to four columns, from mobile to 1280px wide
- the same height for cards in a row

Find card blocks with `get_forge_blocks(category: "cards")`.

## Not sure which pattern fits?

Describe the screen to `plan_forge_ui`. It picks blocks for each feature and lists alternatives you can swap in.
