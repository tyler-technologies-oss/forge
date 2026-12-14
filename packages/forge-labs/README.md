# Tyler Forge™ Labs

Experimental [Tyler Forge™](https://forge.tylertech.com/) Web Components for teams that want to try new features while staying on `@tylertech/forge` 3.x.

> [!WARNING]
> Lab is never stable. Any release, including a patch, may contain breaking changes. Pin an exact version and read the changelog before upgrading. Do not build anything critical on a lab component.

## Install

```sh
npm install --save-exact @tylertech/forge-labs
```

`@tylertech/forge` is a peer dependency. The lab minor version names the Forge major it pairs with: `0.3.x` works with `@tylertech/forge` 3.x.

## Usage

```ts
import { defineDateTimePickerComponent } from '@tylertech/forge-labs/date-time-picker';

defineDateTimePickerComponent();
```

```html
<forge-date-time-picker></forge-date-time-picker>
```

## Components

| Component                | Import                                   |
| ------------------------ | ---------------------------------------- |
| `forge-date-time-picker` | `@tylertech/forge-labs/date-time-picker` |
| `forge-date-time-field`  | `@tylertech/forge-labs/date-time-field`  |

## Known limitations

- Lab ships custom elements only. There are no React or Angular adapters: Angular has no `ControlValueAccessor` for the form-associated elements, and React has no JSX typings.
- Accessible names and live announcements are English-only and can't be overridden yet.
- With the default `value-mode="temporal"`, a browser without native `Temporal` loads `temporal-polyfill/global`, which installs `Temporal` on the page. Until it loads, `value` is an ISO string, and a console warning says so if the load fails. Use `value-mode="date"` or `"iso"` to avoid it.
- In right-to-left pages the masked time field shows its parts in a different visual order, for example `AM 09:00` for `09:00 AM`. The value is not affected.

## Graduation

A lab component that is ready graduates to `@tylertech/forge` with the same tag name, so moving to the stable version means changing the import only. Components that do not graduate are removed.

## License

Apache-2.0
