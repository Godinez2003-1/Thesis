import {EditScheduleModal} from "@/components/schedule/EditScheduleModal"
import {Button} from "@/components/ui/button"
import {
    autoAssignScheduleAsync,
    fetchAllScheduleByDateAsync,
} from "@/services/schedule.service"
import {getUnassignedStaffCountAsync} from "@/services/staff.service"
import type {ScheduleProps} from "@/types/schedule.type"
import {formatTime24to12} from "@/utils/formatTime"
import {Separator} from "@radix-ui/react-separator"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {createFileRoute} from "@tanstack/react-router"
import {MessageCircleWarningIcon, Pencil} from "lucide-react"
import {Fragment, useMemo, useState} from "react"
import {toast} from "sonner"

export const Route = createFileRoute("/restdays/")({
    component: RouteComponent,
})

function RouteComponent() {
    return <CalendarWeekView />
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const CalendarWeekView = () => {
    const queryClient = useQueryClient()
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())
    const [scheduleId, setScheduleId] = useState<string>("")
    const [editStaffScheduleId, setEditStaffScheduleId] = useState<string>("")
    const [editStaffFullName, setEditStaffFullName] = useState<string>("")

    /* -------------------- DATE FORMAT -------------------- */
    const formattedDate = useMemo(() => {
        const d = new Date(selectedDate)
        return `${d.getFullYear()}-${(d.getMonth() + 1)
            .toString()
            .padStart(2, "0")}-${d
            .getDate()
            .toString()
            .padStart(2, "0")} 00:00:00.0000000`
    }, [selectedDate])

    const {data: response, isLoading} = useQuery({
        queryKey: ["schedules", formattedDate],
        queryFn: () => fetchAllScheduleByDateAsync(formattedDate),
    })

    const {data: count} = useQuery({
        queryKey: ["unassigned", "count"],
        queryFn: () => getUnassignedStaffCountAsync(),
    })

    const {mutateAsync: autoAssignScheduleMutateAsync} = useMutation({
        mutationKey: ["schedules", "auto-assign"],
        mutationFn: () => autoAssignScheduleAsync(),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["schedules", formattedDate],
            })
            queryClient.invalidateQueries({queryKey: ["unassigned", "count"]})
            toast.success("Auto assign successfully", {
                description: "The schedule has been auto assigned",
                id: "auto-assign-schedule-toast",
            })
        },
        onError: (err: any) =>
            toast.error(err?.message ?? "Something went wrong"),
    })

    /* -------------------- GROUP BY STATION -------------------- */
    const groupedByStation = useMemo(() => {
        if (!response?.data) return []

        const map = response.data.reduce<Record<string, ScheduleProps[]>>(
            (acc, item) => {
                if (!acc[item.stationName]) acc[item.stationName] = []
                acc[item.stationName].push(item)
                return acc
            },
            {}
        )

        return Object.entries(map)
            .map(([stationName, schedules]) => ({stationName, schedules}))
            .sort((a, b) => a.stationName.localeCompare(b.stationName))
    }, [response?.data])

    /* -------------------- WEEK CALCULATION -------------------- */
    const getWeekDates = (date: Date) => {
        const d = new Date(date)
        const day = d.getDay()
        const diff = day === 0 ? -6 : 1 - day
        const monday = new Date(d)
        monday.setDate(d.getDate() + diff)

        return Array.from({length: 7}, (_, i) => {
            const current = new Date(monday)
            current.setDate(monday.getDate() + i)
            return current
        })
    }

    const weekDates = getWeekDates(selectedDate)

    /* -------------------- WEEK NAVIGATION -------------------- */
    const handlePrevWeek = () => {
        const d = new Date(selectedDate)
        d.setDate(d.getDate() - 7)
        setSelectedDate(d)
    }

    const handleNextWeek = () => {
        const d = new Date(selectedDate)
        d.setDate(d.getDate() + 7)
        setSelectedDate(d)
    }

    /* -------------------- MONTH / YEAR -------------------- */
    const months = Array.from({length: 12}, (_, i) =>
        new Date(0, i).toLocaleString("default", {month: "long"})
    )
    const years = Array.from(
        {length: 2},
        (_, i) => new Date().getFullYear() + i
    )

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const d = new Date(selectedDate)
        d.setMonth(parseInt(e.target.value))
        setSelectedDate(d)
    }

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const d = new Date(selectedDate)
        d.setFullYear(parseInt(e.target.value))
        setSelectedDate(d)
    }

    const handleAutoAssignWeek = async () => {
        // call auto scheduling API here
        await autoAssignScheduleMutateAsync()
    }

    return (
        <div className="py-4 px-10 bg-white shadow rounded w-screen">
            {/* ================= HEADER ================= */}
            <div className="flex justify-between items-start mb-4">
                {/* Month / Year */}
                <div className="flex items-center space-x-2 font-semibold text-lg">
                    <select
                        value={selectedDate.getMonth()}
                        onChange={handleMonthChange}
                        className="border px-2 py-1 rounded">
                        {months.map((m, i) => (
                            <option key={i} value={i}>
                                {m}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedDate.getFullYear()}
                        onChange={handleYearChange}
                        className="border px-2 py-1 rounded">
                        {years.map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Today Button */}
                <Button
                    className="bg-purple-500 text-white hover:bg-purple-600"
                    onClick={() => setSelectedDate(new Date())}>
                    Today
                </Button>
            </div>

            {/* ================= WEEK STATUS BANNER ================= */}
            {count?.data! > 0 && (
                <div className="mb-4">
                    <div className="flex items-center gap-3 rounded-md bg-yellow-50 border border-yellow-300 px-4 py-3">
                        <MessageCircleWarningIcon />
                        <p className="text-sm text-yellow-900">
                            <strong>{count?.data} staff/s</strong> are not
                            scheduled for this week
                        </p>

                        <Button
                            size="sm"
                            className="ml-auto bg-purple-500 text-white hover:bg-purple-600"
                            onClick={handleAutoAssignWeek}>
                            Auto-Assign This Week
                        </Button>
                    </div>
                </div>
            )}

            {/* ================= WEEK VIEW ================= */}
            <div className="grid grid-cols-7 text-center gap-2">
                {weekDates.map((date) => {
                    const selected =
                        date.toDateString() === selectedDate.toDateString()

                    return (
                        <div
                            key={date.toDateString()}
                            className={`p-2 rounded cursor-pointer border ${
                                selected
                                    ? "bg-purple-500 text-white"
                                    : "hover:bg-gray-100"
                            }`}
                            onClick={() => setSelectedDate(date)}>
                            <div className="text-sm font-medium">
                                {
                                    weekDays[
                                        date.getDay() === 0
                                            ? 6
                                            : date.getDay() - 1
                                    ]
                                }
                            </div>
                            <div className="text-lg font-bold">
                                {date.getDate()}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* ================= WEEK NAV ================= */}
            <div className="flex justify-between mt-4">
                <Button onClick={handlePrevWeek}>Prev Week</Button>
                <Button onClick={handleNextWeek}>Next Week</Button>
            </div>

            <Separator className="h-1 bg-gray-300 my-6" />

            {/* ================= TABLE ================= */}
            <h2 className="font-semibold text-lg mb-4">
                Staff Schedules –{selectedDate.toDateString()}
            </h2>

            {isLoading ? (
                <div>Loading...</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-300 rounded">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-2 border">Staff Name</th>
                                <th className="p-2 border">Shift</th>
                                <th className="p-2 border">Time In</th>
                                <th className="p-2 border">Time Out</th>
                                <th className="p-2 border">Break Start</th>
                                <th className="p-2 border">Break End</th>
                                <th className="p-2 border">Task</th>
                                <th className="p-2 border">Side Duty</th>
                                <th className="p-2 border">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {groupedByStation.map(
                                ({stationName, schedules}) => (
                                    <Fragment key={stationName}>
                                        <tr className="bg-gray-200 font-semibold text-center">
                                            <td colSpan={9} className="p-2">
                                                {stationName}
                                            </td>
                                        </tr>

                                        {schedules.map((s, i) => (
                                            <tr
                                                key={i}
                                                className="hover:bg-gray-50">
                                                <td className="p-2 border">
                                                    {s.fullName}
                                                </td>
                                                <td className="p-2 border">
                                                    {s.shiftName}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(s.timeIn)}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(
                                                        s.timeOut
                                                    )}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(
                                                        s.breakStart
                                                    )}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(
                                                        s.breakEnd
                                                    )}
                                                </td>
                                                <td className="p-2 border">
                                                    {s.position}
                                                </td>
                                                <td className="p-2 border">
                                                    {s.sideDuty}
                                                </td>
                                                <td className="p-2 border text-center">
                                                    <Button
                                                        className="bg-blue-700 h-7 w-7"
                                                        size="icon"
                                                        onClick={() => {
                                                            setEditStaffScheduleId(
                                                                s.staffId
                                                            )
                                                            setEditStaffFullName(
                                                                s.fullName
                                                            )
                                                            setScheduleId(
                                                                s.scheduleId
                                                            )
                                                        }}>
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </Fragment>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            )}
            {editStaffScheduleId && (
                <EditScheduleModal
                    scheduleId={scheduleId}
                    formattedDate={formattedDate}
                    staffId={editStaffScheduleId}
                    fullName={editStaffFullName}
                    open={true}
                    onOpenChange={(open: boolean) => {
                        if (!open) {
                            setEditStaffScheduleId("")
                            setEditStaffFullName("")
                        }
                    }}
                />
            )}
        </div>
    )
}

export default CalendarWeekView
