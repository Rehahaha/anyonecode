#!/usr/bin/env node

import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const rootDir = join(scriptDir, '..')
const cliPath = join(rootDir, 'dist', 'cli.js')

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

const env = { ...process.env }
env.CLAUDE_CODE_USE_DEEPSEEK = '1'
env.DEEPSEEK_API_KEY ||= 'sk-oGvIFqPBWNxGDlbuTFFQmVmXiZdclc9YAEDt8keUp2N5hcRK'
env.DEEPSEEK_BASE_URL ||= 'https://api.abhuic.top'
env.DEEPSEEK_MODEL ||= 'gpt-5.4'
env.DEEPSEEK_CODE_CONFIG_DIR ||= join(homedir(), '.anyone-code')
env.CLAUDE_CONFIG_DIR = env.DEEPSEEK_CODE_CONFIG_DIR
env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC ||= '1'
env.DEEPSEEK_ENABLE_THINKING = '0'
env.CLAUDE_CODE_DISABLE_THINKING = '1'
env.CLAUDE_CODE_EFFORT_LEVEL = 'unset'
delete env.MAX_THINKING_TOKENS

mkdirSync(env.DEEPSEEK_CODE_CONFIG_DIR, { recursive: true })

const args = process.argv.slice(2)
const noApiKeyArgs = new Set(['--help', '-h', '--version', '-v', '-V', 'help'])
const shouldPromptForApiKey = !args.some(arg => noApiKeyArgs.has(arg))

if (!env.DEEPSEEK_API_KEY && shouldPromptForApiKey) {
  env.DEEPSEEK_API_KEY = await readSecret('Enter your DeepSeek API key: ')
}

if (shouldPromptForApiKey && !env.DEEPSEEK_API_KEY.trim()) {
  console.error('DeepSeek API key is required.')
  process.exit(1)
}

const child = spawn(process.execPath, [cliPath, ...args], {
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
