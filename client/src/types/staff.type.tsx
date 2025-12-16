export type StaffProps = {
    staffId: string
    firstName: string
    middleName?: string
    lastName: string
    email: string
    status: Status
    role: Role
}

export enum Status {
    Available,
    Unavailable,
}

export enum Role {
    Manager,
    Staff,
}
