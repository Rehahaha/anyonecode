# AnyoneCode

[English](README.md) | [简体中文](README_CN.md)

AnyoneCode is a local CLI coding agent adapted from the Claude Code codebase to run against any Anthropic-compatible API.

It keeps the familiar terminal agent workflow: project-aware chat, tool execution, permission prompts, MCP support, sub-agents, file editing, and non-interactive `-p` mode.

> This is an independent community fork. It is not an official Anthropic product.

## Status

- Builds locally with Node.js.
- Uses custom API through environment variables.
- Keeps generated build output out of git.
- Intended for local use from source, not as an npm package release yet.

## Requirements

- Node.js 18 or newer
- npm
- An API key for your provider

## Install From Source

```powershell
git clone https://github.com/yourname/anyonecode.git anyonecode
cd anyonecode
npm ci --ignore-scripts
npm run check
```

`npm run check` builds `dist/cli.js` and verifies the CLI version.

## Run

### First Run (Configure API)

```powershell
run-anyone.cmd
```

On first run, you'll be prompted to configure:

- **API Address**: Your API provider URL (e.g., `https://api.abhuic.top`)
- **Model**: Model name (e.g., `gpt-5.4`)
- **API Key**: Your API key

Configuration is saved to `%USERPROFILE%\.anyone-code\api-config.json`

### Subsequent Runs

```powershell
run-anyone.cmd
run-anyone.cmd -p "summarize this repository"
```

### Reconfigure API

```powershell
run-anyone.cmd --config
# or short form
run-anyone.cmd -c
```

### Optional Local Link

```powershell
npm link
anyone-code --version
anyone-code
```

If you no longer want the linked command:

```powershell
npm unlink -g anyonecode
```

## Configuration

### Environment Variables

```powershell
$env:DEEPSEEK_API_KEY = "sk-..."
$env:DEEPSEEK_BASE_URL = "https://api.example.com"
$env:DEEPSEEK_MODEL = "gpt-5.4"
$env:DEPSEEK_CODE_CONFIG_DIR = "$env:USERPROFILE\.anyone-code"
```

Or copy `.env.example` to your shell profile.

### Supported API Providers

Any Anthropic-compatible API provider works, including:

- Custom API endpoints
- Third-party proxies
- Self-hosted solutions

Model aliases:

| Alias | Model |
| --- | --- |
| `sonnet`, `opus`, `best` | Configured default |
| `haiku` | Configured default |

## Privacy Notes

AnyoneCode is a local CLI. It can read files and run commands in the workspace you approve. Model requests are sent to the configured API endpoint.

Do not commit API keys, local transcripts, `.env` files, build output, or personal logs. The repository `.gitignore` excludes the common local files and generated directories.

## Build Output

Generated directories are intentionally ignored:

- `dist/`
- `build-src/`
- `node_modules/`

Rebuild with:

```powershell
npm run build
```

## Legal And Attribution

This repository contains code adapted from the Claude Code package and keeps attribution to the original rights holders. No additional open-source license is granted by this repository. See [NOTICE.md](NOTICE.md).

Before redistributing, publishing packages, or using this commercially, review the upstream terms and get legal advice where needed.