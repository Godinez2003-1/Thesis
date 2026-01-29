export type AuthenticatedUser = {
    userId: string
    username: string
    email: string
    role: string
}

export type ChangePasswordType = {
    currentPassword: string
    newPassword: string
}
