import {z} from "zod"

export const createStaffSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(2, {message: "First name must be at least 2 characters long"})
        .max(50),
    middleName: z.string().trim().max(50).optional(),
    lastName: z
        .string()
        .min(2, {message: "Last name must be at least 2 characters long"})
        .max(50),
    email: z.email({message: "Email must be a valid email address"}),
    status: z.number(),
    role: z.number(),
})

export type createStaffInfer = z.infer<typeof createStaffSchema>
