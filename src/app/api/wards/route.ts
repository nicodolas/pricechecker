import locations from '@/lib/locations.json'
export function GET(request:Request) {
    const key = new URL(request.url).searchParams.get('provinceId')
    const province = locations.find(p=>String(p.id)===key)
    if (!province) return Response.json({error:'Tỉnh không hợp lệ'}, {status:400})
    return Response.json(Object.entries(province.wards).map(([id,name])=>({id,name,provinceId:province.id})))
}
