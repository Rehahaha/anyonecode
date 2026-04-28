# AnyoneCode

[English](README.md) | [简体中文](README_CN.md)

AnyoneCode 是一个本地命令行编程代理，基于 Claude Code 代码库改造，可接入任何兼容 Anthropic API 的后端服务。

它保留了熟悉的终端代理工作流：项目感知聊天、工具执行、权限提示、MCP 支持、子代理、文件编辑和非交互式 `-p` 模式。

> 这是一个独立社区分支，不是 Anthropic 官方产品。

## 状态

- 本地 Node.js 构建
- 通过环境变量配置自定义 API
- 构建输出不纳入 git
- 仅供本地源码使用，暂未发布 npm 包

## 依赖

- Node.js 18 或更高版本
- npm
- API 提供商的密钥

## 源码安装

```powershell
git clone https://github.com/yourname/anyonecode.git anyonecode
cd anyonecode
npm ci --ignore-scripts
npm run check
```

`npm run check` 会构建 `dist/cli.js` 并验证 CLI 版本。

## 运行

### 首次运行（配置 API）

```powershell
run-anyone.cmd
```

首次运行时会提示配置：

- **API 地址**：你的 API 提供商 URL（如 `https://api.abhuic.top`）
- **Model**：模型名称（如 `gpt-5.4`）
- **API Key**：你的 API 密钥

配置保存在 `%USERPROFILE%\.anyone-code\api-config.json`

### 后续运行

```powershell
run-anyone.cmd
run-anyone.cmd -p "summarize this repository"
```

### 重新配置 API

```powershell
run-anyone.cmd --config
# 或简写
run-anyone.cmd -c
```

### 可选：本地命令链接

```powershell
npm link
anyone-code --version
anyone-code
```

取消链接：

```powershell
npm unlink -g anyonecode
```

## 配置

### 环境变量

```powershell
$env:DEPSEEK_API_KEY = "sk-..."
$env:DEPSEEK_BASE_URL = "https://api.example.com"
$env:DEPSEEK_MODEL = "gpt-5.4"
$env:DEPSEEK_CODE_CONFIG_DIR = "$env:USERPROFILE\.anyone-code"
```

也可以复制 `.env.example` 到你的 shell 配置中。

### 支持的 API 提供商

任何兼容 Anthropic API 的后端都可使用，包括：

- 自定义 API 端点
- 第三方代理
- 自托管方案

模型别名：

| 别名 | 模型 |
| --- | --- |
| `sonnet`, `opus`, `best` | 默认配置 |
| `haiku` | 默认配置 |

## 隐私说明

AnyoneCode 是本地 CLI。它会在你批准后读取文件和执行命令，模型请求会发送到你配置的 API 端点。

请勿提交 API 密钥、本地对话记录、`.env` 文件、构建输出或个人日志。仓库的 `.gitignore` 会排除常见的本地文件和生成目录。

## 构建输出

以下目录被刻意忽略：

- `dist/`
- `build-src/`
- `node_modules/`

重新构建：

```powershell
npm run build
```

## 法律与归属

本仓库包含从 Claude Code 包改编的代码，保留对原始权利人的归属。本仓库不授予任何额外的开源许可。请参阅 [NOTICE.md](NOTICE.md)。

在重新分发、发布包或商用之前，请查看上游条款并在必要时寻求法律建议。