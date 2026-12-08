---
'@tylertech/forge': patch
---

fix(icon): apply icons during the Lit update instead of queuing a `setTimeout` per icon, so rendering many icons with the same name no longer floods the task queue with zero-delay timers
