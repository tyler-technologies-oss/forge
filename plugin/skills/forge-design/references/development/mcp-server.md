# Forge MCP Server

Give AI clients direct access to Forge component documentation, design tokens, and code generation.

**Important**

Always validate AI-generated code and information for accuracy. LLMs can make assumptions and mistakes.

The Tyler Forge™ MCP Server provides AI clients with direct access to Forge component documentation, design tokens, and code generation capabilities.
It helps developers discover components, generate framework-specific examples, and follow best practices while building with Forge.

## Quick Setup

The recommended way to use Forge MCP is the **hosted remote server**. Add this URL to your AI client and you're done. No sign-in is required.

```
https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

### Claude Code

```bash
claude mcp add --transport http -s [scope] forge https://forge-mcp-6ea25f585a82.herokuapp.com/mcp
```

The `[scope]` must be `user`, `project` or `local`. Use `user` to make Forge available in every project.

If you also want Claude Code to enforce the Forge workflow with a skill and hooks, install the [Claude Code plugin](./claude-code-plugin.md) instead.
The plugin runs its own copy of the server, so don't add both.

### Claude.ai & Desktop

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

### Other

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

### Why the remote server

- **Nothing to install.** You don't need Node.js, npm or `npx`, and no local process has to start. It works on any machine, including ones where you can't install Node.js.
- **Always up to date.** The Forge team deploys updates to the server, so new tools, blocks, rules and fixes reach every client right away, with no package to download or upgrade.
- **Faster to start.** A session connects to a server that's already running, with component data and guidance already loaded, instead of waiting for `npx` to download and start a local server.
- **Works in every client.** That includes Claude.ai, which can only connect to MCP servers by URL.
- **One setup for the whole team.** Everyone shares the same URL, with nothing to keep in sync from machine to machine.

The remote server sends Forge's rules and build workflow to your AI client when it connects, so the AI knows to plan from blocks and validate its markup without any extra setup.

The remote server can't read your project's `node_modules`, so it answers from the latest published version of `@tylertech/forge`. If your project is on an
older version, use the [local server](#local-server) so component APIs match what you have installed.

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

## Using the Forge MCP Server

Once the Forge MCP server is set up in your AI client, you can start interacting with it using natural language prompts.

The server sends Forge's rules and workflow to your client when it connects, so you don't need to select the `mode` prompt below for most tasks. If you
installed the [Claude Code plugin](./claude-code-plugin.md), the `forge-design` skill also activates whenever you mention Forge components or ask to
build UI with them.

### Prompts

Prompts are selected by the user and are sent as a message. They can be used to provide common instructions/rules to guide LLMs on how to properly use the MCP server.

You can activate prompts in your AI client (if supported) by specifying the prompt name, typically via a slash command, or via prompt selection UI.

- `mode`: Sets baseline rules when running Forge-specific task.

  This prompt accepts a `[task]` parameter where you can describe your specific request/query. This helps guide the LLM to use the correct MCP
  server tools, as well as includes some rules and best practices when outputting Tyler Forge-related code.

- `build`, `prototype`, `review`, `setup` and `migrate`: The Forge skills, as prompts. Clients that load skills over MCP, such as Claude Code, show
  these as skills instead (`/forge:build`), so they don't list the prompts. Each accepts an optional `[task]` parameter.

Learn more about MCP prompts [here](https://modelcontextprotocol.io/specification/2025-06-18/server/prompts).

### Essential Tools

The MCP server provides these key capabilities:

- **Planning**: `plan_forge_ui` — one call with the scope, features and icons returns the matching blocks with their code, each component's do/don't rules, verified icons and the imports
- **Blocks**: `get_forge_blocks` — fetch one block by id, or find blocks for one component
- **Validation**: `validate_markup` — checks a whole page in one call: every Forge tag, attribute, slot, event and icon, plus the design rules (inline styles, heading styles, Forge components over styled divs and native tables)
- **Preview**: `preview_forge_ui` — renders a page's HTML live in the chat, in light or dark and at desktop, tablet or phone width, in clients that show MCP Apps such as claude.ai and Claude Desktop. It also returns the validation report, so other clients still get it
- **Component Discovery**: `find_components`, `get_component_docs`, `find_icons`
- **Guidance**: `get_forge_guidance` — any docs page, including installation, framework, icon and typography setup
- **Design System Access**: `get_design_tokens`
- **Migration Guidance**: `get_version_migration_guide`

### Tips

- **Be specific.** Name the components, framework, version constraints and requirements you have in mind, rather than asking general questions.
- **Break big requests down.** Split a large request into smaller, focused ones.
- **Review the output.** Always review and test AI-generated code before you use it, and cross-check it against the Forge docs.
- **Manage context.** In long conversations, compact or clear the context now and then so it stays relevant.

Some prompts to start with:

```
"What forge components should I use to create a navigation sidebar?"

"Find components for creating a responsive form in React."

"Help me add a forge data table with sorting, filtering, and pagination to this page."

"Help me upgrade this page from Forge v2 to v3."
```

## Contributing

The Tyler Forge™ MCP Server is open source, in the [tyler-technologies-oss/forge](https://github.com/tyler-technologies-oss/forge) repository under
`packages/forge-mcp`. Report bugs, request features, open pull requests, and share usage patterns there.

The server is only as good as its documentation. Its guidance comes from this docs site and the component API docs in the Forge repository, so if you find a
gap, improve the page it comes from, or the MCP [markdown templates](https://github.com/tyler-technologies-oss/forge/tree/main/packages/forge-mcp/templates).

## Resources

- [What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
- [VS Code MCP documentation](https://code.visualstudio.com/docs/copilot/customization/mcp-servers)
- [Claude Code MCP documentation](https://docs.claude.com/en/docs/claude-code/mcp)
- [Claude Desktop MCP documentation](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)
