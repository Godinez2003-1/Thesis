import {object, string, type infer as zInfer} from "zod"

export const LoginSchema = object({
    username: string().trim().min(1, "Username is required"),
    password: string().trim().min(1, "Password is required"),
    // .min(8, "Password must be at least 8 characters")
    // .regex(/[0-9]/, "Password must contain at least one number")
    // .regex(
    //     /[^a-zA-Z0-9]/,
    //     "Password must contain at least one special character",
    // )
    // .regex(/[A-Z]/, "Password must contain at least one uppercase letter"),
})

const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=~`[\]{}|\\:;"'<>,.?/]).{6,}$/

export const ChangePasswordSchema = object({
    currentPassword: string().min(1, "Current password is required"),
    newPassword: string()
        .min(6, "New password must be at least 6 characters")
        .regex(
            passwordRegex,
            "Password must have 1 uppercase, 1 lowercase, 1 number, and 1 special character",
        ),
    confirmPassword: string().min(6, "Confirm password is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
})

export type ChangePasswordInfer = zInfer<typeof ChangePasswordSchema>

export type LoginSchemaInfer = zInfer<typeof LoginSchema>
