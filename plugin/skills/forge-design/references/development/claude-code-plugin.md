# Claude Code Plugin

Make Claude Code follow the Forge workflow with the forge-design skill and enforcement hooks.

The **Forge plugin** for Claude Code adds a `/forge-design` skill and enforcement hooks on top of the [Forge MCP server](./mcp-server.md). Most people
don't need it, because the server already gives the AI Forge's rules and workflow. Install the plugin if you want Claude Code to **enforce** that workflow, so it
can't write Forge markup before planning from blocks, or finish before validating it.

The plugin runs its own copy of the MCP server locally with `npx`, so it needs Node.js >=20.10. Don't add the [remote server](./mcp-server.md) as well,
or Claude Code will have two `forge` servers with the same tools.

## Install

```bash
/plugin marketplace add tyler-technologies-oss/forge
/plugin install forge@tyler-forge
```

Verify it installed correctly:

```bash
/skills
```

You may need to restart Claude Code or run `/reload-skills` if the skill doesn't appear.

## What the plugin adds

- **The `forge-design` skill**: a workflow and ruleset (not a standalone knowledge base) that tells the agent when to call `plan_forge_ui`, `get_forge_blocks` and `validate_markup`, and enforces rules like "start from a block" and "never write Forge markup from memory."
- **Enforcement hooks**: a `PreToolUse` hook blocks any `Edit`/`Write` containing `<forge-*>` markup unless a `plan_forge_ui` call (or, for a single component, a `get_forge_blocks` call) already happened earlier in the same turn. A `Stop` hook blocks the turn from ending if any Forge tag was written but never checked with `validate_markup`, which also enforces the Forge design rules.

The hooks look for the plugin's own MCP tool calls in the transcript, so they only work with the server the plugin installs. That's why the plugin ships the
skill, the hooks and the server together.

Older plugins also use `generate_ui_plan`, `validate_ui_plan`, `list_components`, `validate_component_api`, `get_usage_guide` and the `setup_*` tools. The server still provides them, but the current plugin hides them with `FORGE_MCP_LEGACY_TOOLS=false`.

## Keep the plugin up to date

The plugin always runs the latest published MCP server, but the `forge-design` skill and hooks only update when a new plugin version is released. Claude Code doesn't auto-update third-party marketplaces by default, so turn it on once:

1. Run `/plugin`.
2. Open the **Marketplaces** tab and select `tyler-forge`.
3. Choose **Enable auto-update**.

With auto-update on, Claude Code checks for a new plugin version shortly after each session starts. When one is installed, run `/reload-plugins` to use it right away, or it loads the next time you start Claude Code.

To update manually instead:

```bash
claude plugin marketplace update tyler-forge
claude plugin update forge@tyler-forge
```

### If Enable auto-update is missing

If the `tyler-forge` marketplace shows **Update marketplace** and **Remove marketplace** but no **Enable auto-update**, one of these is usually the cause:

- **Updates are turned off in your environment.** When `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, or `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` is set, Claude Code
  turns off plugin auto-update and hides the option. To turn it back on, set `FORCE_AUTOUPDATE_PLUGINS=1`, for example in the `env` block of
  `~/.claude/settings.json`:

  ```json
  {
    "env": {
      "FORCE_AUTOUPDATE_PLUGINS": "1"
    }
  }
  ```

- **Your organization manages Claude Code.** Run `/status`. If `Enterprise managed settings` is listed under setting sources, your administrator may have turned
  updates off, and their settings take precedence.

- **Your Claude Code is out of date.** Run `claude update`, then check again.

Until auto-update is available, choose **Update marketplace** in the same menu, or run the manual update commands above, to get the latest version.

## Moving from the `forge-mcp` marketplace

The plugin used to be installed from the `tyler-technologies-oss/forge-mcp` repository, which is now archived. Run `claude plugin marketplace list`. If `tyler-forge` shows `tyler-technologies-oss/forge-mcp` as its source, switch to the current marketplace:

```bash
/plugin marketplace remove tyler-forge
/plugin marketplace add tyler-technologies-oss/forge
/plugin install forge@tyler-forge
```

Removing the marketplace also uninstalls the plugin, so the last command reinstalls it.

## Resources

- [Claude Code plugins documentation](https://docs.claude.com/en/docs/claude-code/plugins)
- [Claude Code MCP documentation](https://docs.claude.com/en/docs/claude-code/mcp)
