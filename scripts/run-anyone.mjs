#!/usr/bin/env node

import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const rootDir = join(scriptDir, '..')
const cliPath = join(rootDir, 'dist', 'cli.js')
const configDir = join(homedir(), '.anyone-code')
const configFile = join(configDir, 'api-config.json')

process.title = 'Anyone Code'
if (process.stdout.isTTY) {
  process.stdout.write('\x1b]0;Anyone Code\x07')
}

function readSecret(prompt) {
  return new Promise(resolve => {
    let value = ''
    process.stdout.write(prompt)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')

    const onData = chunk => {
      value += chunk
      if (value.includes('\r') || value.includes('\n')) {
        process.stdin.pause()
        process.stdin.off('data', onData)
        resolve(value.split(/\r?\n/)[0].trim())
      }
    }

    process.stdin.on('data', onData)
  })
}

function loadConfig() {
  try {
    if (existsSync(configFile)) {
      return JSON.parse(readFileSync(configFile, 'utf-8'))
    }
  } catch {}
  return null
}

function saveConfig(config) {
  mkdirSync(configDir, { recursive: true })
  writeFileSync(configFile, JSON.stringify(config, null, 2))
}

function printConfig(config) {
  console.log('\n╭─── 当前 API 配置 ──────────────────────────────────────╮')
  console.log('│ API:  ', config.baseUrl || '(未设置)')
  console.log('│ Model:', config.model || '(未设置)')
  console.log('│ Key:   ', config.apiKey ? config.apiKey.slice(0, 8) + '...' : '(未设置)')
  console.log('╰───────────────────────────────────────────╯\n')
}

const args = process.argv.slice(2)

const noConfigArgs = new Set(['--help', '-h', '--version', '-v', '-V', 'help'])
const isHelp = args.some(a => noConfigArgs.has(a))
const forceConfig = args.includes('--config') || args.includes('-c')

let apiConfig = loadConfig()

if (!apiConfig || forceConfig) {
  if (forceConfig) {
    console.log('\n>>> 重新配置 API\n')
  } else if (!isHelp) {
    console.log('\n>>> 首次启动，请配置 API\n')
  }

  if (!isHelp && (!apiConfig || forceConfig)) {
    if (!forceConfig) {
      printConfig({})
    }

    const newConfig = {}

    const baseUrl = await readSecret('API 地址 (Base URL): ')
    if (baseUrl.trim()) {
      newConfig.baseUrl = baseUrl.trim()
    } else if (apiConfig?.baseUrl) {
      newConfig.baseUrl = apiConfig.baseUrl
    }

    const model = await readSecret('Model 名称 [gpt-5.4]: ')
    newConfig.model = model.trim() || apiConfig?.model || 'gpt-5.4'

    const apiKey = await readSecret('API Key: ')
    if (apiKey.trim()) {
      newConfig.apiKey = apiKey.trim()
    } else if (apiConfig?.apiKey) {
      newConfig.apiKey = apiConfig.apiKey
    }

    if (!newConfig.baseUrl || !newConfig.apiKey) {
      console.error('\n错误: API 地址和 Key 都是必需的\n')
      process.exit(1)
    }

    apiConfig = newConfig
    saveConfig(apiConfig)
    console.log('\n✓ 配置已保存\n')
    printConfig(apiConfig)
  }
} else if (!isHelp) {
  console.log('\n>>> 加载已保存的配置\n')
  printConfig(apiConfig)
}

const env = { ...process.env }
env.CLAUDE_CODE_USE_DEEPSEEK = '1'
env.DEEPSEEK_CODE_CONFIG_DIR ||= configDir
env.CLAUDE_CONFIG_DIR = env.DEEPSEEK_CODE_CONFIG_DIR
env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC ||= '1'
env.DEEPSEEK_ENABLE_THINKING = '0'
env.CLAUDE_CODE_DISABLE_THINKING = '1'
env.CLAUDE_CODE_EFFORT_LEVEL = 'unset'
delete env.MAX_THINKING_TOKENS

if (apiConfig) {
  env.DEEPSEEK_BASE_URL = apiConfig.baseUrl
  env.DEEPSEEK_MODEL = apiConfig.model
  env.DEEPSEEK_API_KEY = apiConfig.apiKey
}

mkdirSync(configDir, { recursive: true })

const filteredArgs = args.filter(a => !a.startsWith('--config') && a !== '-c')

const child = spawn(process.execPath, [cliPath, ...filteredArgs], {
  cwd: process.cwd(),
  env,
  stdio: 'inherit',
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
  }
  process.exit(code ?? 1)
})