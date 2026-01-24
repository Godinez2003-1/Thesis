export type ScheduleProps = {
    scheduleId: string
    staffId: string
    fullName: string
    shiftName: string
    timeIn: string
    timeOut: string
    breakStart: string
    breakEnd: string
    stationName: string
    position: string
    sideDuty: string
    date: string
}

export type EditSchedulePayload = {
    staffStationId: string
    shiftId: string
    assignmentId: string
}
