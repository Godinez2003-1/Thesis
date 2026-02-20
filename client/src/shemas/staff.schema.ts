import {object, string, email, number, type infer as zInfer} from "zod"

export const CreateStaffSchema = object({
    firstName: string()
        .trim()
        .min(2, {message: "First name must be at least 2 characters long"})
        .max(50),
    middleName: string().trim().max(50).optional(),
    lastName: string()
        .trim()
        .min(2, {message: "Last name must be at least 2 characters long"})
        .max(50),
    email: email({message: "Email must be a valid email address"}),
    role: number(),
})

export const EditStaffSchema = object({
    firstName: string()
        .trim()
        .min(2, {message: "First name must be at least 2 characters long"})
        .max(50),
    middleName: string().trim().max(50).optional(),
    lastName: string()
        .trim()
        .min(2, {message: "Last name must be at least 2 characters long"})
        .max(50),
    email: email({message: "Email must be a valid email address"}),
    role: number(),
})

export const EditStaffEmailSchema = object({
    email: email({message: "Email must be a valid email address"}),
})

export type EditStaffEmailInfer = zInfer<typeof EditStaffEmailSchema>
export type CreateStaffInfer = zInfer<typeof CreateStaffSchema>
export type EditStaffInfer = zInfer<typeof EditStaffSchema>
