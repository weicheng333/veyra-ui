import { spawn } from 'node:child_process'
import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const helper = fileURLToPath(new URL('./presence.swift', import.meta.url))

export function localOwnerId() {
  const uid = process.getuid?.()
  return uid === undefined ? undefined : `local:${uid}`
}

export function proveLocalPresence({ action, name, id, revision, impact }) {
  if (process.platform !== 'darwin' || !process.stdin.isTTY || !process.stderr.isTTY) return Promise.resolve(false)
  try {
    if (statSync('/dev/console').uid !== process.getuid?.() || process.getuid?.() === 0) return Promise.resolve(false)
  } catch {
    return Promise.resolve(false)
  }
  const target = JSON.stringify({ action, name, id, revision, impact })
  process.stderr.write(`Owner confirmation requested for ${target}\n`)
  return new Promise(resolve => {
    const child = spawn('/usr/bin/swift', [helper, `Approve ${target}`], {
      stdio: 'ignore', env: { PATH: '/usr/bin:/bin', HOME: process.env.HOME }, timeout: 120_000,
    })
    child.once('error', () => resolve(false))
    child.once('close', code => resolve(code === 0))
  })
}
