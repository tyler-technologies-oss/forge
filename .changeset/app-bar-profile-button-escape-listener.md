---
'@tylertech/forge': patch
---

fix(app-bar-profile-button): stop moving focus to the profile button on Escape after the profile card closes. The button's document `keydown` listener is now removed when the card closes, instead of staying attached until the element is destroyed.
