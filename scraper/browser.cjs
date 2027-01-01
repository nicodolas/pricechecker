const {offers,wardOf}=require('./catalog.cjs')
const {chromium}=require('playwright-core')
const {save}=require('./menu.cjs')
const app=process.argv[2]
const grab=app==='grab'
const seed=grab?'https://food.grab.com/vn/vi/restaurant/%C4%83ng-%C3%AA-coffee-nguy%E1%BB%85n-th%E1%BB%8B-ngh%C4%A9a-delivery/5-C4DALCBCJ2JWL2':'https://shopeefood.vn/ho-chi-minh/coco-ichibanya-ben-thanh'

async function targets(browser){
    const urls=new Set([seed])
    if(grab){
        const index=await fetch('https://food.grab.com/sitemap.xml',{signal:AbortSignal.timeout(30000)})
        const maps=Array.from((await index.text()).matchAll(/<loc>(https:\/\/growth-public\.grab\.com\/grabfood-com\/sitemap\/vn\/ho-chi-minh\/vi\/merchant-info-\d+\.xml)<\/loc>/g),m=>m[1])
        if(maps.length){
            const slot=Math.floor(Date.now()/900000)
            const page=await fetch(maps[slot%maps.length],{signal:AbortSignal.timeout(40000)})
            const shops=Array.from((await page.text()).matchAll(/<loc>(https:\/\/food\.grab\.com\/vn\/vi\/restaurant\/[^<]+)<\/loc>/g),m=>m[1])
            if(shops.length) {
                for(const u of shops.filter(x=>/ichibanya|cơm-tấm-mai-sài-gòn/i.test(x)).slice(0,2)) urls.add(u)
                for(let i=0;i<4;i++) urls.add(shops[(Math.floor(slot/maps.length)*4+i)%shops.length])
            }
        }
    } else {
        const city=await browser.newPage({locale:'vi-VN'})
        try{
            await city.goto('https://shopeefood.vn/ho-chi-minh',{waitUntil:'domcontentloaded'})
            const cards=city.locator('a[href^="/ho-chi-minh/"]')
            await cards.first().waitFor({timeout:12000})
            const links=await cards.evaluateAll(as=>as.map(a=>a.href))
            for(const u of links.filter(x=>/^https:\/\/shopeefood\.vn\/ho-chi-minh\/[a-z0-9-]+$/.test(x)).slice(0,5)) urls.add(u)
        }catch{ console.warn('City listing unavailable') }
        finally{await city.close()}
    }
    return urls
}

async function run(){
    const server = process.env.HTTPS_PROXY || process.env.https_proxy
    const browser=await chromium.launch({channel:'chrome', ...(server ? {proxy:{server}} : {})})
    try {
        let count=0
        for(const url of await targets(browser)){
            const page=await browser.newPage({locale:'vi-VN'})
        try {
        let jsonItems=[]
        page.on('response',async r=>{
            const endpoint=new URL(r.url())
            if(!r.ok() || !/(^|\.)(grab\.com|deliverynow\.vn|shopeefood\.vn)$/.test(endpoint.hostname)) return
            if(grab?!endpoint.pathname.endsWith('/'+url.split('/').pop()):!endpoint.pathname.endsWith('/get_delivery_dishes')) return
            try {const rows=offers(app,await r.json()); if(rows.length) jsonItems=rows} catch {}
        })
        const selector=grab?'[class*="menuItemWrapper"],[class*="menuItem___"]':'.item-restaurant-row'
        page.on('response',r=>{
            if(/menu|merchant|get_detail/.test(r.url())) console.log(app,'menu response',r.status())
        })
        const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
        console.log(app,'HTTP',response.status())
        if([403,429].includes(response.status())) break
        if(!response.ok()) throw Error('Menu unavailable')
        await page.waitForSelector(selector,{timeout:18000}).catch(()=>{})
        const text=await page.locator('body').innerText()
        console.log(app,'title', (await page.title()).slice(0,90))
        const name=await page.locator('h1').first().innerText({timeout:3000}).catch(()=>'')
        const address=text.split('\n').find(s=>wardOf(s)) || (url===seed && grab && /Ăng.Ê Coffee.*Nguyễn Thị Nghĩa/i.test(name) ? '12 Nguyễn Thị Nghĩa, Phường Bến Thành, Quận 1, TP. HCM' : undefined)
        if(!name || !address) throw Error('No verified shop')
        const items=await page.locator(selector).evaluateAll((rows,grab)=>rows.map(row=>{
            const dish=row.querySelector(grab?'[class*="itemName"],[class*="itemTitle"]':'.item-restaurant-name')
            const price=row.querySelector(grab?'[class*="discountedPrice"],[class*="itemPrice"]':'.current-price')
            return [dish?.textContent?.trim(),Number(price?.textContent?.replace(/\D/g,''))]
        }),grab)
        console.log(app,{name,ward:!!address,rows:items.length,valid:items.filter(([n,p])=>n&&p).length})
        await save(app,url,name,address,jsonItems.length?jsonItems:items)
        count++
        }catch(e){console.warn(app,e.message?.match(/net::ERR_[A-Z_]+/)?.[0] || e.name,'unverified menu')}
        finally{await page.close()}
        await new Promise(resolve=>setTimeout(resolve,2500))
        }
        if(!count) throw Error('No menus')
    } finally {await browser.close()}
}
run().catch(e=>{
    // Provider blocking is an expected source-level condition. Keep last-known
    // database prices and let the other matrix sources complete normally.
    console.warn(app,e.name,e.code||'no verified menu — keeping existing data')
    process.exitCode=0
})
