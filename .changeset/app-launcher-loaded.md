---
'@tylertech/forge': minor
---

feat(app-launcher): add `loaded` to show an empty state when there are no apps

Empty `relatedApps` and `allApps` still show the loading skeleton by default. Set `loaded` once your request finishes, and if both lists are empty the launcher shows "No applications found" (the `empty-state-text` slot) instead of loading forever.
