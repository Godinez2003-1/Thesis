import {Button} from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog"
import {Label} from "../ui/label"
import {fetchShiftsAsync} from "@/services/shift.service"
import {
    fetchStaffAssignedToStationAsync,
    getStaffStationIdAsync,
} from "@/services/staff.service"
import {fetchAllAssignmentByStationId} from "@/services/assignment.service"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {useEffect, useState} from "react"
import {toast} from "sonner"
import {editScheduleByIdAsync} from "@/services/schedule.service"
import {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
} from "@/components/ui/select"

type EditShiftProps = {
    scheduleId: string
    formattedDate: string
    staffId: string
    fullName: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function EditScheduleModal({
    scheduleId,
    formattedDate,
    staffId,
    fullName,
    open,
    onOpenChange,
}: EditShiftProps) {
    const queryClient = useQueryClient()

    /* -------------------- QUERIES -------------------- */
    const {data: stationsAssigned} = useQuery({
        queryKey: ["stationsAssigned", staffId],
        queryFn: () => fetchStaffAssignedToStationAsync(staffId),
        enabled: open,
    })

    const [selectedStationId, setSelectedStationId] = useState<string | null>(
        null,
    )
    const [selectedAssignmentId, setSelectedAssignmentId] = useState<
        string | null
    >(null)
    const [selectedShiftId, setSelectedShiftId] = useState<string | null>(null)

    const {data: assignments} = useQuery({
        queryKey: ["assignments", staffId, selectedStationId],
        queryFn: () => fetchAllAssignmentByStationId(selectedStationId!),
        enabled: !!selectedStationId && open,
    })

    const {data: shifts} = useQuery({
        queryKey: ["shifts"],
        queryFn: fetchShiftsAsync,
        enabled: open,
    })

    const {data: staffStationId} = useQuery({
        queryKey: ["staffStationId", staffId, selectedStationId],
        queryFn: () => getStaffStationIdAsync(staffId, selectedStationId!),
        enabled: !!selectedStationId && open,
    })

    /* -------------------- DEFAULT SELECTIONS -------------------- */
    useEffect(() => {
        if (!selectedStationId && stationsAssigned?.data?.length) {
            setSelectedStationId(stationsAssigned.data[0].stationId)
        }
    }, [stationsAssigned, selectedStationId])

    useEffect(() => {
        if (!selectedAssignmentId && assignments?.data?.length) {
            setSelectedAssignmentId(assignments.data[0].assignmentId)
        }
    }, [assignments, selectedAssignmentId])

    useEffect(() => {
        if (!selectedShiftId && shifts?.data?.length) {
            setSelectedShiftId(shifts.data[0].shiftId)
        }
    }, [shifts, selectedShiftId])

    /* -------------------- MUTATION -------------------- */
    const {mutateAsync: editSchedule} = useMutation({
        mutationFn: editScheduleByIdAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["schedules", formattedDate],
            })
            toast.success("Schedule updated successfully")
            onOpenChange(false)
        },
        onError: () => {
            toast.error("Failed to update schedule")
        },
    })

    /* -------------------- SUBMIT -------------------- */
    const onSubmit = async () => {
        if (
            !staffStationId?.data ||
            !selectedAssignmentId ||
            !selectedShiftId
        ) {
            toast.error("Please complete all fields")
            return
        }

        await editSchedule({
            scheduleId,
            staffStationId: staffStationId.data,
            assignmentId: selectedAssignmentId,
            shiftId: selectedShiftId,
        })
    }

    /* -------------------- UI -------------------- */
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Schedule for {fullName}</DialogTitle>
                    <DialogDescription className="text-sm text-gray-500">
                        Modify the station, assignment, side duty, and shift for
                        this staff member.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                    {/* STATION */}
                    {selectedStationId && stationsAssigned?.data && (
                        <div>
                            <Label>Station</Label>
                            <Select
                                value={selectedStationId}
                                onValueChange={(val) => {
                                    setSelectedStationId(val)
                                    setSelectedAssignmentId(null)
                                }}>
                                <SelectTrigger className="text-accent w-full mt-1 py-5">
                                    <SelectValue placeholder="Select Station" />
                                </SelectTrigger>
                                <SelectContent>
                                    {stationsAssigned.data.map((station) => (
                                        <SelectItem
                                            key={station.stationId}
                                            value={station.stationId}
                                            className="data-highlighted:bg-accent data-highlighted:text-background rounded px-2 py-1">
                                            {station.stationName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* ASSIGNMENT + SIDE DUTY */}
                    {selectedAssignmentId && assignments?.data && (
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <Label>Position</Label>
                                <Select
                                    value={selectedAssignmentId}
                                    onValueChange={(val) =>
                                        setSelectedAssignmentId(val)
                                    }>
                                    <SelectTrigger className="text-accent w-full mt-1 py-5">
                                        <SelectValue placeholder="Select Assignment" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {assignments.data.map((assignment) => (
                                            <SelectItem
                                                key={assignment.assignmentId}
                                                value={assignment.assignmentId}
                                                className="data-highlighted:bg-accent data-highlighted:text-background rounded px-2 py-1">
                                                {assignment.position}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex-1">
                                <Label>Side Duty</Label>
                                <p className="border py-2 px-4 mt-1 rounded-sm bg-gray-50 text-accent">
                                    {assignments.data.find(
                                        (a) =>
                                            a.assignmentId ===
                                            selectedAssignmentId,
                                    )?.sideDuty ?? "—"}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* SHIFT */}
                    {selectedShiftId && shifts?.data && (
                        <div>
                            <Label>Shift</Label>
                            <Select
                                value={selectedShiftId}
                                onValueChange={(val) =>
                                    setSelectedShiftId(val)
                                }>
                                <SelectTrigger className="text-accent w-full mt-1 py-5">
                                    <SelectValue placeholder="Select Shift" />
                                </SelectTrigger>
                                <SelectContent>
                                    {shifts.data.map((shift) => (
                                        <SelectItem
                                            key={shift.shiftId}
                                            value={shift.shiftId}
                                            className="data-highlighted:bg-accent data-highlighted:text-background rounded px-2 py-1">
                                            {shift.shiftName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* SUBMIT */}
                    <Button
                        onClick={onSubmit}
                        className="w-full mt-4 bg-accent text-background hover:bg-accent/90">
                        Save Changes
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
