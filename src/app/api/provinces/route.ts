import locations from '@/lib/locations.json'
export const dynamic = 'force-static'
export function GET() {
    return Response.json(locations.map(({id,name})=>({id,name})))
}
