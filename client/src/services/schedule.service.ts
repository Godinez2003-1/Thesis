import axios from "axios"
import type {ApiResponse, ApiResponseWithoutData} from "@/types/base.type"
import type {EditSchedulePayload, ScheduleProps} from "@/types/schedule.type"

const baseUrl = import.meta.env.VITE_API_URL

export async function fetchAllScheduleByDateAsync(
    date: string,
): Promise<ApiResponse<ScheduleProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/schedule/${date}`)
        console.log(date)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function autoAssignScheduleAsync(): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.post(`${baseUrl}/schedule/assign`)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

type EditSchedulePayloadWithId = EditSchedulePayload & {scheduleId: string}
export async function editScheduleByIdAsync(
    payload: EditSchedulePayloadWithId,
): Promise<ApiResponseWithoutData> {
    const {scheduleId, ...data} = payload
    try {
        const {
            data: {success, message},
        } = await axios.put(`${baseUrl}/schedule?id=${scheduleId}`, data)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchAllSchedulesByStationAsync({
    date,
    staffId,
}: {
    date: string
    staffId: string
}): Promise<ApiResponse<ScheduleProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(
            `${baseUrl}/Schedule/StationSchedule/${date}?staffId=${staffId}`,
        )
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}
