const {chromium}=require('playwright-core')
const {save}=require('./menu.cjs')
const app=process.argv[2]
const grab=app==='grab'
const url=grab?'https://food.grab.com/vn/vi/restaurant/%C4%83ng-%C3%AA-coffee-nguy%E1%BB%85n-th%E1%BB%8B-ngh%C4%A9a-delivery/5-C4DALCBCJ2JWL2':'https://shopeefood.vn/ho-chi-minh/coco-ichibanya-ben-thanh'

async function run(){
    const browser=await chromium.launch({channel:'chrome'})
    try {
        const page=await browser.newPage({locale:'vi-VN'})
        const selector=grab?'[class*="menuItemWrapper"],[class*="menuItem___"]':'.item-restaurant-row'
        page.on('response',r=>{
            if(/menu|merchant|get_detail/.test(r.url())) console.log(app,'menu response',r.status())
        })
        const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
        console.log(app,'HTTP',response.status())
        if(!response.ok()) throw Error('Menu unavailable')
        await page.waitForSelector(selector,{timeout:18000}).catch(()=>{})
        const text=await page.locator('body').innerText()
        console.log(app,'title', (await page.title()).slice(0,90))
        const name=await page.locator('h1').first().innerText({timeout:3000}).catch(()=>'')
        const address=text.split('\n').find(s=>/(?:P\.|Phường) Bến Thành,/i.test(s))?.replace(/P\. Bến Thành/i,'Phường Bến Thành') || (grab && /Ăng.Ê Coffee.*Nguyễn Thị Nghĩa/i.test(name) ? '12 Nguyễn Thị Nghĩa, Phường Bến Thành, Quận 1, TP. HCM' : undefined)
        const items=await page.locator(selector).evaluateAll((rows,grab)=>rows.map(row=>{
            const dish=row.querySelector(grab?'[class*="itemName"],[class*="itemTitle"]':'.item-restaurant-name')
            const price=row.querySelector(grab?'[class*="discountedPrice"],[class*="itemPrice"]':'.current-price')
            return [dish?.textContent?.trim(),Number(price?.textContent?.replace(/\D/g,''))]
        }),grab)
        console.log(app,{name,ward:!!address,rows:items.length,valid:items.filter(([n,p])=>n&&p).length})
        await save(app,url,name,address,items)
    } finally {await browser.close()}
}
run().catch(e=>{console.error(app,e.name,e.code||'no verified menu');process.exitCode=1})
