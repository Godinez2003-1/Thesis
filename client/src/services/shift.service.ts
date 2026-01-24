import type {CreateShiftInfer} from "@/shemas/shift.schema"
import type {
    ApiResponse,
    ApiResponseWithCount,
    ApiResponseWithoutData,
} from "@/types/base.type"
import type {ShiftProps} from "@/types/shift.type"
import axios from "axios"

const baseUrl = import.meta.env.VITE_API_URL

export async function fetchAllShiftsAsync(
    page: number,
    pageSize: number = 10
): Promise<ApiResponseWithCount<ShiftProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/shift`, {
            params: {
                page,
                pageSize,
            },
        })
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchShiftByIdAsync(
    shiftId: string
): Promise<ApiResponse<ShiftProps>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/shift/${shiftId}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function addShiftAsync(
    data: CreateShiftInfer
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {message, success},
        } = await axios.post(`${baseUrl}/shift`, data)
        return {message, success}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function editShiftAsync(
    payload: ShiftProps
): Promise<ApiResponseWithoutData> {
    const {shiftId, createdAt, ...data} = payload
    const sanitized = {
        shiftName: data.shiftName,
        timeIn: `${data.timeIn}:00`,
        timeOut: `${data.timeOut}:00`,
        breakStart: `${data.breakStart}:00`,
        breakEnd: `${data.breakEnd}:00`,
    }
    try {
        const {
            data: {success, message},
        } = await axios.put(`${baseUrl}/shift?id=${shiftId}`, sanitized)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function deleteShiftByIdAsync(
    shiftId: string
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {message, success},
        } = await axios.delete(`${baseUrl}/shift/${shiftId}`)
        return {message, success}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchShiftsAsync(): Promise<ApiResponse<ShiftProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/shift/all`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}
