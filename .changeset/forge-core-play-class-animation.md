---
'@tylertech/forge-core': minor
---

Add `playClassAnimation` and `playClassTransition`. Each adds a class to an element and resolves once the CSS animations or transitions it starts on that element finish, with `false` if any was cancelled. Forge uses them for its overlay and panel motion, and other Forge-based libraries can now use them too.
