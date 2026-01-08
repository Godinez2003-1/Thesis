export type StationProps = {
    stationId: string
    stationName: string
    createdAt: string
}

export type EditStationPayload = {
    stationId: string
    stationName: string
}

export type StationAssignment = {
    staffId: string
    staffName: string
}

export type StationAssignmentProps = {
    assignmentId: string
    position: string
    sideDuty: string
    createdAt: string
}
