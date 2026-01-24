import {Button} from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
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
        null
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
        enabled: !!selectedStationId && open, // 🔥 IMPORTANT
    })

    /* -------------------- DEFAULT SELECTIONS -------------------- */

    // Default station
    useEffect(() => {
        if (!selectedStationId && stationsAssigned?.data?.length) {
            setSelectedStationId(stationsAssigned.data[0].stationId)
        }
    }, [stationsAssigned, selectedStationId])

    // Default assignment (after station changes)
    useEffect(() => {
        if (!selectedAssignmentId && assignments?.data?.length) {
            setSelectedAssignmentId(assignments.data[0].assignmentId)
        }
    }, [assignments, selectedAssignmentId])

    // Default shift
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
                </DialogHeader>

                <div className="space-y-4">
                    {/* STATION */}
                    <div>
                        <Label>Station</Label>
                        {selectedStationId && stationsAssigned?.data && (
                            <select
                                value={selectedStationId}
                                onChange={(e) => {
                                    setSelectedStationId(e.target.value)
                                    setSelectedAssignmentId(null) // 🔥 REQUIRED
                                }}
                                className="mt-1 w-full border rounded p-2">
                                {stationsAssigned.data.map((station) => (
                                    <option
                                        key={station.stationId}
                                        value={station.stationId}>
                                        {station.stationName}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* ASSIGNMENT + SIDE DUTY */}
                    {selectedAssignmentId && assignments?.data && (
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <Label>Assignment</Label>
                                <select
                                    value={selectedAssignmentId}
                                    onChange={(e) =>
                                        setSelectedAssignmentId(e.target.value)
                                    }
                                    className="mt-1 w-full border rounded p-2">
                                    {assignments.data.map((assignment) => (
                                        <option
                                            key={assignment.assignmentId}
                                            value={assignment.assignmentId}>
                                            {assignment.position}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex-1">
                                <Label>Side Duty</Label>
                                <p className="border py-2 px-4 mt-1 rounded-sm">
                                    {assignments.data.find(
                                        (a) =>
                                            a.assignmentId ===
                                            selectedAssignmentId
                                    )?.sideDuty ?? "—"}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* SHIFT */}
                    <div>
                        <Label>Shift</Label>
                        {selectedShiftId && shifts?.data && (
                            <select
                                value={selectedShiftId}
                                onChange={(e) =>
                                    setSelectedShiftId(e.target.value)
                                }
                                className="mt-1 w-full border rounded p-2">
                                {shifts.data.map((shift) => (
                                    <option
                                        key={shift.shiftId}
                                        value={shift.shiftId}>
                                        {shift.shiftName}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* SUBMIT */}
                    <Button onClick={onSubmit} className="w-full">
                        Save Changes
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
