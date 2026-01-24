import {object, string, type infer as zInfer} from "zod"

export const CreateShiftSchema = object({
    shiftName: string().min(2).max(100),
    timeIn: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    timeOut: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    breakStart: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    breakEnd: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
})

export const EditShiftSchema = object({
    shiftName: string().min(2).max(100),
    timeIn: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    timeOut: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    breakStart: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    breakEnd: string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
})

export type CreateShiftInfer = zInfer<typeof CreateShiftSchema>
export type EditShiftInfer = zInfer<typeof EditShiftSchema>
