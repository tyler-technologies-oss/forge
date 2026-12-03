# Forge MCP Server

Give AI clients direct access to Forge component documentation, design tokens, and code generation.

**Important**

Always validate AI-generated code and information for accuracy. LLMs can make assumptions and mistakes.

The Tyler Forge™ MCP Server provides AI clients with direct access to Forge component documentation, design tokens, and code generation capabilities.
It helps developers discover components, generate framework-specific examples, and follow best practices while building with Forge.

**Key Principle**: While the MCP server significantly enhances AI assistance, always verify generated code, validate component usage, and test implementations
thoroughly.

## Quick Setup

The recommended way to use Forge MCP is the **hosted remote server**. Add this URL to your AI client and you're done:

```
https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

No sign-in is required. Setup steps for each client are [below](#claude-code).

### Why the remote server

- **Nothing to install.** You don't need Node.js, npm or `npx`, and no local process has to start. It works on any machine, including ones where you can't install Node.js.
- **Always up to date.** The Forge team deploys updates to the server, so new tools, blocks, rules and fixes reach every client right away, with no package to download or upgrade.
- **Faster to start.** A session connects to a server that's already running, with component data and guidance already loaded, instead of waiting for `npx` to download and start a local server.
- **Works in every client.** That includes Claude.ai, which can only connect to MCP servers by URL.
- **One setup for the whole team.** Everyone shares the same URL, with nothing to keep in sync from machine to machine.

The remote server sends Forge's rules and build workflow to your AI client when it connects, so the AI knows to plan from blocks and validate its markup without any extra setup.

The remote server can't read your project's `node_modules`, so it answers from the latest published version of `@tylertech/forge`. If your project is on an
older version, use the [local server](#local-server) so component APIs match what you have installed.

### Claude Code

```bash
claude mcp add --transport http -s [scope] forge https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

The `[scope]` must be `user`, `project` or `local`. Use `user` to make Forge available in every project.

If you also want Claude Code to enforce the Forge workflow with a skill and hooks, see the [Claude Code plugin](#claude-code-plugin) instead.

### Claude.ai and Claude Desktop

1. Go to **Customize > Connectors**.
2. Click **Add**, then **Add custom connector**.
3. Name it `Forge`, paste the URL above, and click **Continue**.
4. Under **Authentication**, choose **No sign in**, then click **Add**.

On Team and Enterprise plans, an organization Owner adds the connector under **Organization settings > Connectors**, and members then connect to it from **Customize > Connectors**.

### VS Code

- Open the Command Palette (`Cmd+Shift+P` or `Ctrl+Shift+P`)
- Choose `MCP: Add Server...`
- Choose `HTTP (HTTP or Server-Sent Events)`
- Enter `https://forge-mcp-6ea25f585a82.herokuapp.com/mcp`
- Name the server `forge`
- Choose if you want to use it as a `Global` or `Workspace` MCP server

Or add it to `.vscode/mcp.json`:

```json
{
  "servers": {
    "forge": {
      "type": "http",
      "url": "https://forge-mcp-6ea25f585a82.herokuapp.com/mcp"
    }
  }
}
```

### Codex CLI

```bash
codex mcp add forge --url https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

Or add it to your `config.toml` (which defaults to `~/.codex/config.toml`):

```toml
[mcp_servers.forge]
url = "https://forge-mcp-6ea25f585a82.herokuapp.com/mcp"
```

### Gemini CLI

```bash
gemini mcp add --transport http -s [scope] forge https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

The `[scope]` must be `user` or `project`.

### Other clients

Any client that supports Streamable HTTP can use the same URL. Most accept a configuration like this:

```json
{
  "mcpServers": {
    "forge": {
      "type": "http",
      "url": "https://forge-mcp-6ea25f585a82.herokuapp.com/mcp"
    }
  }
}
```

## Claude Code Plugin

The **Forge plugin** for Claude Code adds a `/forge-design` skill and enforcement hooks on top of the MCP server. Most people don't need it, because the server
already gives the AI Forge's rules and workflow. Install the plugin if you want Claude Code to **enforce** that workflow, so it can't write Forge markup before
planning from blocks, or finish before validating it.

The plugin runs its own copy of the MCP server locally with `npx`, so it needs Node.js >=20.10. Don't add the remote server as well, or Claude Code will have
two `forge` servers with the same tools.

```bash
/plugin marketplace add tyler-technologies-oss/forge
/plugin install forge@tyler-forge
```

Verify it installed correctly:

```bash
/skills
```

You may need to restart Claude Code or run `/reload-skills` if the skill doesn't appear.

### What the plugin adds

- **The `forge-design` skill**: a workflow and ruleset (not a standalone knowledge base) that tells the agent when to call `plan_forge_ui`, `get_forge_blocks` and `validate_markup`, and enforces rules like "start from a block" and "never write Forge markup from memory."
- **Enforcement hooks**: a `PreToolUse` hook blocks any `Edit`/`Write` containing `<forge-*>` markup unless a `plan_forge_ui` call (or, for a single component, a `get_forge_blocks` call) already happened earlier in the same turn. A `Stop` hook blocks the turn from ending if any Forge tag was written but never checked with `validate_markup`, which also enforces the Forge design rules.

The hooks look for the plugin's own MCP tool calls in the transcript, so they only work with the server the plugin installs. That's why the plugin ships the
skill, the hooks and the server together.

### Keep the plugin up to date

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

#### If Enable auto-update is missing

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

### Moving from the `forge-mcp` marketplace

The plugin used to be installed from the `tyler-technologies-oss/forge-mcp` repository, which is now archived. Run `claude plugin marketplace list`. If `tyler-forge` shows `tyler-technologies-oss/forge-mcp` as its source, switch to the current marketplace:

```bash
/plugin marketplace remove tyler-forge
/plugin marketplace add tyler-technologies-oss/forge
/plugin install forge@tyler-forge
```

Removing the marketplace also uninstalls the plugin, so the last command reinstalls it.

## Local Server

You can also run the MCP server (`@tylertech/forge-mcp`) on your own machine as a stdio server. It needs Node.js >=20.10 and npm. Use it when:

- Your project is on an older version of `@tylertech/forge`. The local server reads your project's `node_modules`, so component APIs match the version you have installed.
- You work offline, or your network blocks the remote server.
- You're wiring Forge into a custom agent or client that only runs local servers.

### Claude Code

```bash
claude mcp add -t stdio -s [scope] forge -- npx -y @tylertech/forge-mcp@latest
```

The `[scope]` must be `user`, `project` or `local`.

### Codex CLI

Add the following to your `config.toml` (which defaults to `~/.codex/config.toml`, but refer to the configuration documentation for more advanced setups):

```toml
[mcp_servers.forge]
command = "npx"
args = ["-y", "@tylertech/forge-mcp@latest"]
```

### Gemini CLI

```bash
gemini mcp add -t stdio -s [scope] forge npx -y @tylertech/forge-mcp@latest
```

The `[scope]` must be `user` or `project`.

### VS Code

- Open the Command Palette (`Cmd+Shift+P` or `Ctrl+Shift+P`)
- Choose `MCP: Add Server...`
- Choose `Command (stdio)`
- Enter `npx -y @tylertech/forge-mcp@latest`
- Name the server `forge`
- Choose if you want to use it as a `Global` or `Workspace` MCP server

Or create `.vscode/mcp.json`:

```json
{
  "servers": {
    "forge": {
      "command": "npx",
      "args": ["-y", "@tylertech/forge-mcp@latest"],
      "type": "stdio"
    }
  }
}
```

**Note**: You may need to manually start the MCP server after updating your configuration.

### Claude Desktop

- Open `Settings`
- Choose `Developer`
- Click on `Edit Config`

This will open your file explorer to the directory where the `claude_desktop_config.json` file lives. Edit the file to include the following configuration:

```json
{
  "mcpServers": {
    "forge": {
      "command": "npx",
      "args": ["-y", "@tylertech/forge-mcp@latest"]
    }
  }
}
```

## Using the Forge MCP Server

Once the Forge MCP server is set up in your AI client, you can start interacting with it using natural language prompts.

The server sends Forge's rules and workflow to your client when it connects, so you don't need to select the `forge_mode` prompt below for most tasks. If you
installed the Claude Code plugin, the `forge-design` skill also activates whenever you mention Forge components or ask to build UI with them.

### Prompts

Prompts are selected by the user and are sent as a message. They can be used to provide common instructions/rules to guide LLMs on how to properly use the MCP server.

You can activate prompts in your AI client (if supported) by specifying the prompt name, typically via a slash command, or via prompt selection UI.

- `forge_mode`: Sets baseline rules when running Forge-specific task.

  This prompt accepts a `[task]` parameter where you can describe your specific request/query. This helps guide the LLM to use the correct MCP
  server tools, as well as includes some rules and best practices when outputting Tyler Forge-related code.

Learn more about MCP prompts [here](https://modelcontextprotocol.io/specification/2025-06-18/server/prompts).

### Essential Tools

The MCP server provides these key capabilities:

- **Planning**: `plan_forge_ui` — one call with the scope, features and icons returns the matching blocks with their code, each component's do/don't rules, verified icons and the imports
- **Blocks**: `get_forge_blocks` — fetch one block by id, or find blocks for one component
- **Validation**: `validate_markup` — checks a whole page in one call: every Forge tag, attribute, slot, event and icon, plus the design rules (inline styles, heading styles, Forge components over styled divs and native tables)
- **Component Discovery**: `find_components`, `get_component_docs`, `find_icons`
- **Guidance**: `get_forge_guidance` — any docs page, including installation, framework, icon and typography setup
- **Design System Access**: `get_design_tokens`
- **Migration Guidance**: `get_version_migration_guide`

Older plugins also use `generate_ui_plan`, `validate_ui_plan`, `list_components`, `validate_component_api`, `get_usage_guide` and the `setup_*` tools. The server still provides them, but the current plugin hides them with `FORGE_MCP_LEGACY_TOOLS=false`.

## Best Practices

1. **Be Specific**: Ask for specific components or use cases rather than general questions
2. **Validate Output**: Always review and test AI-generated code before implementation
3. **Provide Context**: Include your framework, version constraints, and specific requirements
4. **Break Down Complex Queries**: Split large requests into smaller, focused questions
5. **Cross-Reference Documentation**: Use the MCP server alongside official Forge documentation
6. **Manage Context**: For lengthy conversations, periodically compact or clear context to maintain relevance.

## Example Usage

To get started with the Forge MCP server, try these example prompts to explore its capabilities:

```
"What forge components should I use to create a navigation sidebar?"

"Find components for creating a responsive form in React."

"Help me add a forge data table with sorting, filtering, and pagination to this page."

"Help me upgrade this page from Forge v2 to v3."
```

**Important**: The above prompts are just basic examples to get started. Tailor your queries to your needs and context, and **be specific**. If you
know what you need and can provide details to guide the LLM, do so. The more information you provide, the better the results.

## Contributing

Found issues or have suggestions? The Tyler Forge™ MCP Server is open source and welcomes contributions:

- **Repository**: [tyler-technologies-oss/forge](https://github.com/tyler-technologies-oss/forge) (`packages/forge-mcp`)
- **Issues**: Report bugs and request features
- **Pull Requests**: Submit code changes and enhancements
- **Discussions**: Share best practices, usage patterns, and improvements

### Documentation

The MCP server will only be as good as its documentation. If you find gaps or areas for improvement, please contribute to the docs via the MCP
[markdown templates](https://github.com/tyler-technologies-oss/forge/tree/main/packages/forge-mcp/templates), or directly in the [Forge repository](https://github.com/tyler-technologies-oss/forge)
where the API docs are generated from.

## Resources

- [What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
- [VS Code MCP documentation](https://code.visualstudio.com/docs/copilot/customization/mcp-servers)
- [Claude Code MCP documentation](https://docs.claude.com/en/docs/claude-code/mcp)
- [Claude Desktop MCP documentation](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)
- [Claude Code plugins documentation](https://docs.claude.com/en/docs/claude-code/plugins)
