'use server'

import {get_request} from "@/app/api/utils";
import {DJANGO_API_ENDPOINTS} from "@/app/urls";
import {handleError} from "@/app/utils";

// Risk modulunun funksiya bayraqları (məs. "Beynəlxalq çərçivə istinadı" göstərilsin/gizli olsun)
export async function GET(request) {
    const access = request.cookies.get('access')
    const refresh = request.cookies.get('refresh')
    try {
        return await get_request(DJANGO_API_ENDPOINTS.RISK.CONFIG, access, refresh)
    } catch (e) {
        console.log('exc is -> ', e)
        return Response.json(handleError(e), {status: 500});
    }
}
