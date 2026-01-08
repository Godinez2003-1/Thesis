import type {
    AssignAssignmentProps,
    AssignmentProps,
} from "@/types/assignment.type"
import type {ApiResponse, ApiResponseWithoutData} from "@/types/base.type"
import axios from "axios"

const baseUrl = import.meta.env.VITE_API_URL

export async function fetchAllAssignmentByStationId(
    stationId: string
): Promise<ApiResponse<AssignmentProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/assignment?stationId=${stationId}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function addAssignmentAsync(
    payload: AssignAssignmentProps
): Promise<ApiResponseWithoutData> {
    const {stationId, ...data} = payload
    try {
        const {
            data: {success, message},
        } = await axios.post(
            `${baseUrl}/assignment?stationId=${stationId}`,
            data
        )
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function deleteAssignmentByIdAsync(
    assignmentId: string
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.delete(`${baseUrl}/assignment?id=${assignmentId}`)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}
