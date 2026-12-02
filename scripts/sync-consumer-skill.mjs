#!/usr/bin/env node
/**
 * Syncs the single-source consumer skill from packages/core/skills/veyra-ui-consumer
 * into every packages/theme-* /skill/ directory so each published theme package ships
 * an identical, zero-duplication AI onboarding skill.
 *
 * Usage:
 *   node scripts/sync-consumer-skill.mjs          # sync
 *   node scripts/sync-consumer-skill.mjs --check  # verify byte-for-byte parity
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const sourceDir = join(root, 'packages/core/skills/veyra-ui-consumer')
const packagesDir = join(root, 'packages')
const checkOnly = process.argv.includes('--check')

function listFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    return entry.isDirectory() ? listFiles(full) : [full]
  }).sort()
}

const sourceFiles = listFiles(sourceDir)
const themeDirs = readdirSync(packagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith('theme-'))
  .map((entry) => join(packagesDir, entry.name))
  .sort()

const drifts = []

for (const themeDir of themeDirs) {
  const targetDir = join(themeDir, 'skill')
  const expectedRelSet = new Set(sourceFiles.map((f) => relative(sourceDir, f)))

  if (checkOnly) {
    const existingFiles = listFiles(targetDir)
    const existingRelSet = new Set(existingFiles.map((f) => relative(targetDir, f)))
    for (const rel of expectedRelSet) {
      const srcBuf = readFileSync(join(sourceDir, rel))
      const dstPath = join(targetDir, rel)
      if (!existsSync(dstPath) || !readFileSync(dstPath).equals(srcBuf)) {
        drifts.push(`${relative(root, dstPath)} is missing or out of sync`)
      }
    }
    for (const rel of existingRelSet) {
      if (!expectedRelSet.has(rel)) {
        drifts.push(`${relative(root, join(targetDir, rel))} is an extra stale file`)
      }
    }
  } else {
    rmSync(targetDir, { recursive: true, force: true })
    for (const srcFile of sourceFiles) {
      const rel = relative(sourceDir, srcFile)
      const dstFile = join(targetDir, rel)
      mkdirSync(dirname(dstFile), { recursive: true })
      writeFileSync(dstFile, readFileSync(srcFile))
    }
  }
}

if (checkOnly) {
  if (drifts.length > 0) {
    console.error('Consumer skill drift detected:\n' + drifts.map((d) => `  - ${d}`).join('\n'))
    process.exit(1)
  }
  console.log(`Consumer skill is current (${themeDirs.length} themes synced from @veyra-ui/core)`)
} else {
  console.log(`Synced veyra-ui-consumer skill into ${themeDirs.length} theme packages`)
}
