import type {CreateStaffInfer} from "@/shemas/staff.schema"
import type {
    ApiResponse,
    ApiResponseWithCount,
    ApiResponseWithoutData,
} from "@/types/base.type"
import type {
    StaffAssignmentProps,
    StaffNameProps,
    StaffProps,
} from "@/types/staff.type"
import type {StationProps} from "@/types/station.type"
import axios from "axios"
const baseUrl = import.meta.env.VITE_API_URL

export async function fetchAllStaffAsync(
    page: number,
    pageSize: number = 10,
    search: string,
): Promise<ApiResponseWithCount<StaffProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff`, {
            params: {
                email: search,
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

export async function fetchStaffByIdAsync(
    staffId: string,
): Promise<ApiResponse<StaffProps>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff/${staffId}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

type CreateStaffWithStations = CreateStaffInfer & {stationIds: string[]}
export async function addStaffAsync(
    data: CreateStaffWithStations,
): Promise<ApiResponseWithoutData> {
    console.log(data)
    try {
        const {
            data: {success, message},
        } = await axios.post(`${baseUrl}/staff`, data)

        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}
type EditStaffWithStations = StaffProps & {stationIds: string[]}
export async function editStaffAsync(
    payload: EditStaffWithStations,
): Promise<ApiResponseWithoutData> {
    const {staffId, ...data} = payload
    try {
        const {
            data: {success, message},
        } = await axios.put(`${baseUrl}/staff?id=${staffId}`, data)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

type EditStaffEmail = {
    staffId: string
    email: string
}
export async function EditStaffEmailByIdAsync(
    payload: EditStaffEmail,
): Promise<ApiResponseWithoutData> {
    console.log(payload)
    try {
        const {
            data: {success, message},
        } = await axios.put(`${baseUrl}/staff/${payload.staffId}/email`, {
            email: payload.email,
        })
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function deleteStaffByIdAsync(
    staffId: string,
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.delete(`${baseUrl}/staff/${staffId}`)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchAllUnassignedStaff(): Promise<
    ApiResponse<StaffNameProps[]>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff/unassign`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchAllAssignedStaffByStationId(
    stationId: string,
): Promise<ApiResponseWithoutData> {
    try {
        const {
            data: {success, message},
        } = await axios.get(`${baseUrl}/staff/assign/${stationId}`)
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function assignStaffAsync(
    payload: StaffAssignmentProps,
): Promise<ApiResponseWithoutData> {
    const {staffId, stationId} = payload
    try {
        const {
            data: {message, success},
        } = await axios.post(
            `${baseUrl}/staff/assign?staffId=${staffId}&stationId=${stationId}`,
        )
        return {message, success}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function assignStaffToAssigmentAsync(payload: {
    assignmentId: string
    staffId: string
}): Promise<ApiResponseWithoutData> {
    const {assignmentId, staffId} = payload
    try {
        const {
            data: {success, message},
        } = await axios.post(
            `${baseUrl}/staff/assign/assignment?staffId=${staffId}&assignmentId=${assignmentId}`,
        )
        return {success, message}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchStaffAssignedToStationAsync(
    staffId: string,
): Promise<ApiResponse<StationProps[]>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(
            `${baseUrl}/staff/assign/station?staffId=${staffId}`,
        )
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function getUnassignedStaffCountAsync(): Promise<
    ApiResponse<number>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff/unassign`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function getStaffStationIdAsync(
    staffId: string,
    stationId: string,
): Promise<ApiResponse<string>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(
            `${baseUrl}/staff/staffstationId?stationId=${stationId}&staffId=${staffId}`,
        )
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

type AllRestDayProps = {
    staffId: string
    fullName: string
    restDays: string[]
}
export async function fetchStaffsRestDays(): Promise<
    ApiResponse<AllRestDayProps[]>
> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff/restdays`)
        console.log(data)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}

export async function fetchStaffRestDays(
    staffId: string,
): Promise<ApiResponse<AllRestDayProps>> {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff/restdays/${staffId}`)
        return {success, message, data}
    } catch (error) {
        console.log(error)
        throw error
    }
}
