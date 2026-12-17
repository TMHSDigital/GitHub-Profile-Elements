#### MCP servers
Servers that give AI agents narrow, local access to real tools. Each one lists every tool it exposes in its README, so you can see what an agent may call before you install it.

| Server | What an agent can do with it | Latest |
|---|---|---|
| [**REPO_ONE**](https://github.com/YOUR_HANDLE/REPO_ONE) | Read the state of a local service and change it only when you allow writes. | ![Release](https://img.shields.io/github/v/release/YOUR_HANDLE/REPO_ONE?style=flat-square&label=) |
| [**REPO_TWO**](https://github.com/YOUR_HANDLE/REPO_TWO) | Search and summarize, read-only. | ![Release](https://img.shields.io/github/v/release/YOUR_HANDLE/REPO_TWO?style=flat-square&label=) |

Add one to Claude Code:

```sh
claude mcp add REPO_ONE -- npx -y REPO_ONE
```

Or to any client that reads an `mcpServers` config:

```json
{ "mcpServers": { "REPO_ONE": { "command": "npx", "args": ["-y", "REPO_ONE"] } } }
```
