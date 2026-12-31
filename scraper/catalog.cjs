const wards=Object.entries(require('../src/lib/locations.json').find(p=>p.id===79).wards)
const normalize=s=>s.normalize().toLowerCase().replace(/\s+/g,' ').trim()
function parts(address){
    return normalize(address).replace(/(^|[ ,])p\.\s*/g,'$1phường ').replace(/(^|[ ,])x\.\s*/g,'$1xã ')
}
function wardOf(address){
    if(typeof address!=='string') return
    const value=parts(address)
    if (/phường an phú, (thành phố thủ đức|quận 2)/.test(value)) return
    const matches=wards.filter(([,name])=>new RegExp('(?:^|[ ,])'+normalize(name)+'(?=$|,| quận | huyện | tp\\.| thành phố )').test(value))
    if(matches.length===1) return {id:matches[0][0],name:matches[0][1]}
}
function branch(name,address){
    const street=parts(address).split(/(?:phường|xã|đặc khu) /)[0].split(',').map(s=>s.trim()).find(s=>/^\d\S* .+/.test(s))
    if(street) return JSON.stringify([normalize(name).split(' - ')[0],street])
}
function offers(app,data){
    const shop=data.merchant||data
    if(app==='grab' && (shop.currency?.code!=='VND'||shop.currency.exponent!==0)) return []
    const categories=app==='grab'?shop.menu?.categories:data.reply?.menu_infos
    if(!Array.isArray(categories)) return []
    return categories.flatMap(c=>c.items||c.dishes||[])
        .filter(i=>i.is_available!==false && !i.soldOut && i.available!==false)
        .map(i=>[i.name,app==='grab'?i.priceInMinorUnit:(i.discount_price?.value||i.price?.value)])
        .filter(([n,p])=>typeof n==='string' && Number.isSafeInteger(p) && p>0)
}
module.exports={wardOf,branch,offers}
