import type {LoginSchemaInfer} from "@/shemas/authentication.schema"
import type {
    AuthenticatedUser,
    ChangePasswordType,
} from "@/types/authentication.type"
import type {ApiResponse, ApiResponseWithoutData} from "@/types/base.type"
import axios from "axios"

const baseUrl = import.meta.env.VITE_API_URL

export async function getAuthenticatedUserAsync(): Promise<
    ApiResponse<AuthenticatedUser>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/authentication`, {
            withCredentials: true,
        })
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function loginAsync(
    payload: LoginSchemaInfer,
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.post(`${baseUrl}/authentication`, payload, {
            withCredentials: true,
        })
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function logoutAsync(): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.delete(`${baseUrl}/authentication`, {
            withCredentials: true,
        })
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}
type ChangePasswordPayload = ChangePasswordType & {staffId: string}
export async function changePasswordAsync(
    payload: ChangePasswordPayload,
): Promise<ApiResponseWithoutData> {
    const {staffId, ...data} = payload
    try {
        const {
            data: {success, message},
        } = await axios.put(
            `${baseUrl}/authentication/changepassword/${staffId}`,
            data,
        )
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}
