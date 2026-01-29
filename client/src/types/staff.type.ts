export type StaffProps = {
    staffId: string
    firstName: string
    middleName?: string
    lastName: string
    email: string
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

export enum Role {
    Manager,
    Staff,
}
