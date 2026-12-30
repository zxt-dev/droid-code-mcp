# Droid Code MCP

An MCP server from the Droid Code project. It lets Claude run code, query SQL and format code.

## Tools
- `run_code` runs a program and returns its output (optional input text and time limit)
- `list_languages` shows what is supported
- `format_code` formats JavaScript, TypeScript, JSON, HTML, CSS, Markdown and YAML

## Languages today
JavaScript, TypeScript, Lua, SQL (SQLite), Scheme, Prolog, C and C++ (learner subset).
Coming next: Python (with numpy and pandas), Ruby, PHP, Go, Java and an optional cloud runner for the rest.

Programs run in sandboxed interpreters or WebAssembly engines, with no network or file access.

## Claude Code
```
claude mcp add droid-code -- npx -y github:zxt-dev/droid-code-mcp
```

## Claude desktop app
Add this to your `claude_desktop_config.json` (Settings, Developer, Edit Config), then restart the app. It needs Node.js 20 or newer installed.
```json
{
  "mcpServers": {
    "droid-code": {
      "command": "npx",
      "args": ["-y", "github:zxt-dev/droid-code-mcp"]
    }
  }
}
```

## Claude mobile app
The phone app cannot start programs on your computer. It can only use remote connectors, so the server must be reachable over HTTPS.

1. Run the server on a machine or host you control:
   ```
   DROID_CODE_TOKEN=pick-a-long-random-secret node src/index.js --http 8787
   ```
   The connector address is `/mcp/<your secret>`.
2. Make it reachable over HTTPS (a host such as Render or Fly, or a tunnel such as Cloudflare Tunnel or Tailscale Funnel).
3. On claude.ai go to Settings, Connectors, Add custom connector, and paste `https://your-host/mcp/<your secret>`. The connector then appears in the mobile app too. (Custom connectors need a paid Claude plan.)

## Safety
- Keep the secret address private. Anyone who has it can run code on your server.
- Engines are sandboxed (QuickJS, WebAssembly, interpreters), but this is not a security boundary against a determined attacker. For a public host, run it in a container with no secrets and limited resources.

## Test
```
npm install
npm test
```
