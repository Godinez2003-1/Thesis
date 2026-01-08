import {object, string, type infer as zInfer} from "zod"

export const CreateAssignmentSchema = object({
    position: string().trim().min(3).max(100),
    sideDuty: string().trim().min(3).max(100),
})

export type CreateAssignmentInfer = zInfer<typeof CreateAssignmentSchema>
