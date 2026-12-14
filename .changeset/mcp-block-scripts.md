---
'@tylertech/forge-mcp': patch
---

fix(forge-mcp): include the readable script of JS-configured blocks (table columns, cell templates, data) in `get_forge_blocks` and `plan_forge_ui`, instead of a `<script src>` tag the model can't read
