import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
const root=process.env.VEYRA_TEST_ROOT||process.cwd()
test('first navigation item can show the same active indicator as every other item',()=>{
 const css=fs.readFileSync(path.join(root,'packages/theme-soft-relief/css/source/lumen.css'),'utf8')
 assert.doesNotMatch(css,/\.desktop-links\s*>\s*a:first-child::after\s*\{\s*display:\s*none/)
 assert.match(css,/\[aria-current=page\]::after/)
})
test('quick start uses the current root selectors, style entry and independent effects contract',()=>{
 const s=fs.readFileSync(path.join(root,'apps/showcase/src/components/ThemeQuickStart.vue'),'utf8')
 assert.doesNotMatch(s,/data-palette|dataset\.palette|embeds @veyra-ui\/effects|直接内置 @veyra-ui\/effects/)
 assert.match(s,/style\.css/)
 assert.match(s,/VConfigProvider/)
 assert.match(s,/:caret-glow="true"/)
})
