# Forge MCP evals

Measures tool calls, tokens, cost and validator errors Claude Code needs to build Forge UI with a given plugin + MCP server pair.

```bash
node packages/forge-mcp/evals/run-evals.mjs \
  --server <https://host/mcp | stdio:/abs/path/to/dist/index.js> \
  --plugin-src <plugin dir> --label <name> [--runs 3] [--model claude-sonnet-5-5] [--concurrency 4] [--prompts 1,2]

node packages/forge-mcp/evals/run-evals.mjs --compare results/a.json results/b.json
node packages/forge-mcp/evals/run-evals.mjs --rescore results/a.json
```

- `--plugin-src` is copied to a temp dir and its `.mcp.json` `forge` entry is pointed at `--server` (skills and hooks come from the source). Baseline = `plugin/` from a `main` worktree.
- Each run uses `claude -p` in an empty temp dir. The globally enabled `forge@tyler-forge` (plus other marketplace plugins) is disabled per run via `--settings`, and the run fails if the stream lists anything but exactly one connected forge MCP server.
- Runs that fail for infrastructure reasons (init check, API errors, timeout, no result) are retried up to 3 attempts. Runs without `index.html` or without any `<forge-*>` element count as failed and are kept as-is.
- Scoring uses the built validator in `packages/forge-mcp/dist/`; `--rescore` re-scores saved HTML with the current build.
- Output goes to `results/<label>-<timestamp>.json` plus `results/<label>-<timestamp>/` holding each run's HTML and raw stream (gitignored).
