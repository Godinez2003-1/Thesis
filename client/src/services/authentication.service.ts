import type {AuthenticatedUser} from "@/types/authentication.type"
import type {ApiResponse} from "@/types/base.type"
import axios from "axios"

const baseUrl = import.meta.env.VITE_API_BASE_URL

export async function getAuthenticatedUser(): Promise<
    ApiResponse<AuthenticatedUser>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/authentication`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}
