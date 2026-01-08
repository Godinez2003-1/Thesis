export type ApiResponse<T> = {
    success: boolean
    message?: string
    data: T
}

export type ApiResponseWithoutData = {
    success: boolean
    message?: string
}

export type ApiResponseWithCount<T> = {
    success: boolean
    message?: string
    data: {
        items: T
        page: number
        pageSize: number
        totalCount: number
    }
}
