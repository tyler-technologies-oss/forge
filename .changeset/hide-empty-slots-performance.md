---
'@tylertech/forge': patch
---

perf: reduce re-renders and DOM work in components that hide empty slots

Updates to slotted content in `forge-app-bar`, `forge-content-scaffold`, `forge-count-card`, `forge-process-step`, `forge-structured-card`, `forge-timeline-item`, and `forge-tree-item` now trigger fewer component re-renders and style updates, and each instance uses fewer event listeners. This is most noticeable on pages with many of these components. There are no API or visual changes.
