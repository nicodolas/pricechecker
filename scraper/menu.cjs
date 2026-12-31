const {neon}=require('@neondatabase/serverless')

async function save(app,url,name,address,items) {
    const menu = new Map()
    for (const [dish,price] of items) {
        if (dish?.trim() && Number.isSafeInteger(price) && price>0)
            menu.set(dish.trim(), price)
    }
    if (!name || !menu.size || !/phường bến thành,/i.test(address)) throw Error('Missing menu or ward')
    const sql=neon(process.env.DATABASE_URL)
    const rows=await sql`
        WITH shop AS (
            INSERT INTO restaurants(name,app,app_restaurant_id,district_id,address,deep_link)
            VALUES(${name},${app},${url},1,${address},${url})
            ON CONFLICT(app,app_restaurant_id) DO UPDATE SET
                address=excluded.address,name=excluded.name,updated_at=now(),is_active=true
            RETURNING id
        ), updated AS (
            INSERT INTO dishes(restaurant_id,name,price,deep_link,last_scraped_at)
            SELECT shop.id,item.key,item.value::integer,${url},now()
            FROM shop,jsonb_each_text(${JSON.stringify(Object.fromEntries(menu))}::jsonb) item
            ON CONFLICT(restaurant_id,name) DO UPDATE SET price=excluded.price,
                is_available=true,last_scraped_at=now()
            RETURNING id,price,name
        ), history AS (
            INSERT INTO price_history(dish_id,price)
            SELECT id,price FROM updated u WHERE price IS DISTINCT FROM
                (SELECT h.price FROM price_history h WHERE h.dish_id=u.id ORDER BY recorded_at DESC LIMIT 1)
        )
        SELECT name,price FROM updated`
    console.log(app, rows.length, rows[0])
}

async function be(url) {
    const response=await fetch(url,{signal:AbortSignal.timeout(20000)})
    if (!response.ok) throw Error('HTTP '+response.status)
    const html=await response.text()
    const address=html.match(/"streetAddress":"([^"]+)"/)?.[1]
    for(const [,chunk] of html.matchAll(/self\.__next_f\.push\((\[.*?\])\)<\/script>/gs)) {
        if (!chunk.includes('initialMenuData')) continue
        const raw=JSON.parse(chunk)[1].split('"initialMenuData":')[1]
        const menu=JSON.parse(raw.split(',"isClosed":')[0])
        const items=menu.categories.filter(c=>c.category_active).flatMap(c=>c.items).filter(i=>i.is_active)
        return save('be',url,items[0]?.restaurant_name,address,items.map(i=>[i.item_name,i.price]))
    }
    throw Error('Missing menu')
}

async function discover(){
    const home=await fetch('https://food.be.com.vn/',{signal:AbortSignal.timeout(20000)})
    if(!home.ok) throw Error('Directory unavailable')
    const links=new Set()
    for(const [,path] of (await home.text()).matchAll(/href="(\/ho-chi-minh\/[a-z0-9-]+-\d+)"><p[^>]*>[^<]*Phường Bến Thành,/gi))
        links.add(path)
    let saved=0
    for(const path of [...links].slice(0,6)){
        try {
            await be('https://food.be.com.vn'+path)
            saved++
        } catch(e){console.warn('Skipped',path,e.code||e.name)}
        await new Promise(resolve=>setTimeout(resolve,1200))
    }
    if(!saved) throw Error('No menus saved')
    console.log('Verified restaurants',saved)
}

module.exports={save}
if(require.main===module) discover().catch(e=>{console.error(e.name,e.code||'menu failed');process.exitCode=1})
