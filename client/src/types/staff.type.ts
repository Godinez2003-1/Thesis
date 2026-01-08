export type StaffProps = {
    staffId: string
    firstName: string
    middleName?: string
    lastName: string
    email: string
    status: Status
    role: Role
}

export type StaffNameProps = {
    staffId: string
    fullName: string
}

export type StaffAssignmentProps = {
    staffId: string
    stationId: string
}

export enum Status {
    Available,
    Unavailable,
}

export enum Role {
    Manager,
    Staff,
}
