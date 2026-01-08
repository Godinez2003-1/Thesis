import type {
    CreateStationInfer,
    EditStationInfer,
} from "@/shemas/station.schema"
import type {
    ApiResponse,
    ApiResponseWithCount,
    ApiResponseWithoutData,
} from "@/types/base.type"
import type {
    EditStationPayload,
    StationAssignmentProps,
    StationProps,
} from "@/types/station.type"
import axios from "axios"

const baseUrl = import.meta.env.VITE_API_URL
export async function fetchAllStationAsync(): Promise<
    ApiResponse<StationProps[]>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/station`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchStationByIdAsync(
    id: string
): Promise<ApiResponse<StationProps>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/station/${id}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function addStationAsync(
    station: CreateStationInfer
): Promise<ApiResponseWithoutData> {
    console.log(station)
    try {
        const {
            data: {success, message},
        } = await axios.post(`${baseUrl}/station`, station)
        return {success, message}
    } catch (error: any) {
        console.log(error)
        throw error
    }
}

type EditStationWithAssignment = {stationId: string} & EditStationInfer
export async function editStationByIdAsync(
    payload: EditStationWithAssignment
): Promise<ApiResponseWithoutData> {
    try {
        const {stationId, ...data} = payload
        console.log(stationId, data)
        const {
            data: {success, message},
        } = await axios.put(`${baseUrl}/station?id=${stationId}`, data)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function deleteStationByIdAsync(
    stationId: string
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.delete(`${baseUrl}/station?id=${stationId}`)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchAllStationAssignAsync(
    stationId: string
): Promise<ApiResponseWithCount<StationAssignmentProps[]>> {
    console.log(stationId)
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/station/assign?stationId=${stationId}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}
