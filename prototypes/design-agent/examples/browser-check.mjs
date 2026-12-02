import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const [base,output,playwrightModule='playwright']=process.argv.slice(2)
const {chromium}=await import(playwrightModule)
await mkdir(output,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
  console.log('Chrome',browser.version())
  for(const [name,viewport] of Object.entries({desktop:{width:1280,height:800},mobile:{width:390,height:844}})) {
    const page=await browser.newPage({viewport})
    const errors=[]
    page.on('pageerror', e=>errors.push(e.message))
    page.on('console', e=>{if(e.type()==='error') errors.push(e.text())})
    const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth===innerWidth)
    await page.goto(base+'/prototypes/design-agent/examples/music/')
    assert.ok(await fits())
    assert.match(await page.locator('.fg-card').evaluate(node=>getComputedStyle(node).backgroundImage),/gradient/)
    await page.getByRole('button',{name:'静港',exact:true}).first().focus()
    assert.ok(await page.getByRole('button',{name:'静港',exact:true}).first().evaluate(node=>node.matches(':focus-visible')))
    await page.keyboard.press('Enter')
    await page.getByRole('heading',{name:'静港'}).waitFor()
    assert.equal(await page.getByRole('slider',{name:'播放进度'}).count(),1)
    assert.equal(await page.getByRole('button',{name:'静港',exact:true}).getAttribute('aria-pressed'),'true')
    await page.getByRole('button',{name:'上移 雨后的路标'}).click()
    assert.match(await page.locator('#queue li').first().innerText(),/雨后的路标/)
    await page.getByRole('button',{name:'下一首'}).click()
    await page.getByRole('heading',{name:'雨后的路标'}).waitFor()
    await page.getByRole('button',{name:'暂停',exact:true}).click()
    assert.ok(await page.getByRole('button',{name:'播放',exact:true}).isVisible())
    assert.ok(await fits())
    await page.screenshot({path:join(output,'music-'+name+'.png'),fullPage:true})
    await page.goto(base+'/prototypes/design-agent/examples/finance/')
    await page.getByRole('link',{name:'查看行情'}).click()
    assert.equal(new URL(page.url()).hash,'#quotes')
    await page.getByRole('button',{name:/DEMO-B/}).click()
    assert.equal(await page.locator('#symbol').inputValue(),'DEMO-B')
    assert.equal(await page.locator('#transactions li').count(),1)
    assert.equal(await page.evaluate(()=>document.activeElement.id),'ledger')
    await page.getByRole('searchbox',{name:'筛选标的'}).fill('DEMO-A')
    assert.equal(await page.locator('#transactions li').count(),2)
    assert.ok(await fits())
    assert.deepEqual(errors,[])
    await page.screenshot({path:join(output,'finance-'+name+'.png'),fullPage:true})
    await page.close()
    console.log(name,'music and finance passed')
  }
} finally {await browser.close()}
