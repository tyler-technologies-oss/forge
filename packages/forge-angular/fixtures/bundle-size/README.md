# Bundle-size fixtures

Production builds of small apps that check forge-angular stays tree-shakable. CI runs them with
`pnpm run test:bundle-size`, which builds each app and prints its total JS (raw and gzip).

| App         | What it imports                                  | Budget (initial, raw) |
| ----------- | ------------------------------------------------ | --------------------- |
| `reference` | `@tylertech/forge/button` only, no adapter       | none (baseline)       |
| `button`    | `ForgeButtonModule`                              | 250 kB                |
| `many`      | 29 component modules from the root forge-angular | 1500 kB               |

## What the budgets guard

The budgets are in `angular.json`. Each one is the measured size plus about 30% headroom. They aren't hard
targets:

- `button` measured about 195 kB. All of Forge is about 1.8 MB, so going over 250 kB means the adapter is pulling
  in components the app didn't ask for.
- `many` measured about 1117 kB, against about 1.8 MB before tree-shaking.

If a budget fails, don't raise it. Look for the import that caused it. The usual cause is a root `@tylertech/forge`
import, or a relative import between `src/lib/` folders instead of an entry name such as
`@tylertech/forge-angular/icon`. Raise a budget only when the extra size comes from something the app really
uses, such as a new feature in a component, and update the numbers here when you do.
