'use server'

import {post_form_request} from "@/app/api/utils";
import {DJANGO_API_ENDPOINTS} from "@/app/urls";
import {handleError} from "@/app/utils";

export async function POST(request) {
    const access = request.cookies.get('access')
    const refresh = request.cookies.get('refresh')
    try {
        const formData = await request.formData()
        return await post_form_request(DJANGO_API_ENDPOINTS.RISK.IMPORT, formData, access, refresh)
    } catch (e) {
        console.log('exc is -> ', e)
        return Response.json(handleError(e), {status: 500});
    }
}
