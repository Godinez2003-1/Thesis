import type {createStaffInfer} from "@/shema/staff.schema"
import axios from "axios"
const baseUrl = import.meta.env.VITE_API_URL

export async function fetchAllStaffAsync(page: number, pageSize: number = 10) {
    try {
        const {
            data: {success, message, data},
        } = await axios.get(`${baseUrl}/staff`, {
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

export async function fetchStaffByIdAsync(staffId: string) {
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

export async function addStaffAsync(data: createStaffInfer) {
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

export async function deleteStaffByIdAsync(staffId: string) {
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
