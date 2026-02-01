import {Fragment, useMemo, useState} from "react"
import {createFileRoute} from "@tanstack/react-router"
import {useQuery, useQueryClient, useMutation} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import {Separator} from "@radix-ui/react-separator"
import {
    Pencil,
    MessageCircleWarningIcon,
    Coffee,
    ChevronDown,
    Loader2,
} from "lucide-react"
import {
    fetchAllScheduleByDateAsync,
    autoAssignScheduleAsync,
} from "@/services/schedule.service"
import {
    fetchStaffsRestDays,
    getUnassignedStaffCountAsync,
} from "@/services/staff.service"
import type {ScheduleProps} from "@/types/schedule.type"
import {formatTime24to12} from "@/utils/formatTime"
import {EditScheduleModal} from "@/components/schedule/EditScheduleModal"
import {toast} from "sonner"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/manager/schedules/")({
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

    /* -------------------- QUERIES -------------------- */
    const {data: response, isPending: isSchedulePending} = useQuery({
        queryKey: ["schedules", formattedDate],
        queryFn: () => fetchAllScheduleByDateAsync(formattedDate),
    })

    const {data: count, isPending: isCountPending} = useQuery({
        queryKey: ["unassigned", "count"],
        queryFn: () => getUnassignedStaffCountAsync(),
    })

    const {data: staffRestDays, isPending: isRestDaysPending} = useQuery({
        queryKey: ["staffsRestDays"],
        queryFn: () => fetchStaffsRestDays(),
    })

    /* -------------------- MUTATIONS -------------------- */
    const {mutateAsync: autoAssignScheduleMutateAsync} = useMutation({
        mutationKey: ["schedules", "auto-assign"],
        mutationFn: () => autoAssignScheduleAsync(),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["schedules", formattedDate],
            })
            queryClient.invalidateQueries({queryKey: ["unassigned", "count"]})
            queryClient.invalidateQueries({queryKey: ["staffRestDays"]})
            toast.success("Auto assign successfully", {
                description: "The schedule has been auto assigned",
            })
        },
        onError: (err: any) =>
            toast.error(err?.message ?? "Something went wrong"),
    })

    /* -------------------- GROUP BY STATION & SORT BY SHIFT -------------------- */
    const groupedByStation = useMemo(() => {
        if (!response?.data) return []

        const map = response.data.reduce<Record<string, ScheduleProps[]>>(
            (acc, item) => {
                if (!acc[item.stationName]) acc[item.stationName] = []
                acc[item.stationName].push(item)
                return acc
            },
            {},
        )

        return Object.entries(map)
            .map(([stationName, schedules]) => {
                const sortedSchedules = schedules.sort((a, b) => {
                    if (a.timeIn && b.timeIn)
                        return a.timeIn.localeCompare(b.timeIn)
                    return a.shiftName.localeCompare(b.shiftName)
                })
                return {stationName, schedules: sortedSchedules}
            })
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
        new Date(0, i).toLocaleString("default", {month: "long"}),
    )
    const years = Array.from(
        {length: 2},
        (_, i) => new Date().getFullYear() + i,
    )

    const handleAutoAssignWeek = async () => {
        await autoAssignScheduleMutateAsync()
    }

    if (isSchedulePending || isCountPending || isRestDaysPending)
        return (
            <div className="flex-1 h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )

    /* -------------------- RENDER -------------------- */
    return (
        <div className="py-4 px-10 bg-white w-screen">
            {/* HEADER */}
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2 font-semibold text-lg">
                    {/* Month Select */}
                    <Select
                        value={selectedDate.getMonth().toString()}
                        onValueChange={(value) => {
                            const d = new Date(selectedDate)
                            d.setMonth(Number(value))
                            setSelectedDate(d)
                        }}>
                        <SelectTrigger className="text-accent hover:bg-accent hover:text-background border-accent relative px-3 py-1 rounded">
                            <SelectValue placeholder="Month" />
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-background" />
                        </SelectTrigger>

                        <SelectContent>
                            {months.map((m, i) => (
                                <SelectItem
                                    key={i}
                                    value={i.toString()}
                                    className="data-highlighted:bg-accent data-highlighted:text-background rounded px-2 py-1">
                                    {m}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Year Select */}
                    <Select
                        value={selectedDate.getFullYear().toString()}
                        onValueChange={(value) => {
                            const d = new Date(selectedDate)
                            d.setFullYear(Number(value))
                            setSelectedDate(d)
                        }}>
                        <SelectTrigger className="text-accent hover:bg-accent hover:text-background border-accent relative px-3 py-1 rounded">
                            <SelectValue placeholder="Year" />
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-background" />
                        </SelectTrigger>

                        <SelectContent>
                            {years.map((y) => (
                                <SelectItem
                                    key={y}
                                    value={y.toString()}
                                    className="data-highlighted:bg-accent data-highlighted:text-background rounded px-2 py-1">
                                    {y}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button
                    className="bg-accent text-white hover:bg-accent/70"
                    onClick={() => setSelectedDate(new Date())}>
                    Today
                </Button>
            </div>

            {/* WEEK STATUS */}
            {count?.data! > 0 && (
                <div className="mb-4">
                    <div className="flex items-center gap-3 rounded-md bg-yellow-50 border border-yellow-300 px-4 py-3">
                        <MessageCircleWarningIcon />
                        <p className="text-sm text-yellow-900">
                            <strong>{count?.data}</strong> staff/s are not
                            scheduled for this week
                        </p>
                        <Button
                            size="sm"
                            className="ml-auto bg-accent text-white hover:bg-accent/90"
                            onClick={handleAutoAssignWeek}>
                            Auto-Assign This Week
                        </Button>
                    </div>
                </div>
            )}

            {/* WEEK VIEW */}
            <div className="grid grid-cols-7 text-center gap-2 mb-4">
                {weekDates.map((date) => {
                    const current = date.toISOString().split("T")[0]
                    const restingStaff = staffRestDays?.data.filter((s) => {
                        const rest1 = s.firstRestDay.split("T")[0]
                        const rest2 = s.secondRestDay.split("T")[0]
                        return rest1 === current || rest2 === current
                    })

                    const restCount = restingStaff?.length ?? 0
                    const selected =
                        date.toDateString() === selectedDate.toDateString()

                    return (
                        <div
                            key={date.toDateString()}
                            className={`relative p-2 rounded cursor-pointer border transition-colors duration-200 ${
                                selected
                                    ? "bg-accent text-white"
                                    : "hover:bg-accent/10"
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

                            {/* Coffee icon + tooltip */}
                            {restCount > 0 && (
                                <div className="absolute top-1 right-1 flex items-center gap-1 group">
                                    <Coffee
                                        className={`w-4 h-4 text-accent ${selected ? `text-white` : `text-accent`}`}
                                    />
                                    <span
                                        className={`text-xs font-semibold text-accent ${
                                            selected
                                                ? "text-white"
                                                : "text-accent"
                                        }`}>
                                        {restCount}
                                    </span>

                                    <div className="absolute top-full mt-1 right-0 hidden group-hover:block bg-white border border-gray-300 shadow-lg rounded p-2 text-xs text-black z-50 w-max min-w-25">
                                        <div className="pb-2 font-bold">
                                            Day off
                                        </div>
                                        {restingStaff?.map((s, index) => {
                                            return (
                                                <>
                                                    <div
                                                        key={s.staffId}
                                                        className="text-justify text-md">
                                                        {index + 1}.{" "}
                                                        {s.fullName}
                                                    </div>
                                                </>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* WEEK NAV */}
            <div className="flex justify-between mb-6">
                <Button
                    className="bg-accent text-white hover:bg-accent/70"
                    onClick={handlePrevWeek}>
                    Prev Week
                </Button>
                <Button
                    className="bg-accent text-white hover:bg-accent/70"
                    onClick={handleNextWeek}>
                    Next Week
                </Button>
            </div>

            <Separator className="h-1 bg-gray-300 my-6" />

            {/* SCHEDULE TABLE */}
            <h2 className="font-semibold text-lg mb-4">
                Staff Schedules – {selectedDate.toDateString()}
            </h2>

            {isSchedulePending ? (
                <div>Loading...</div>
            ) : response?.data?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                    <Coffee className="w-12 h-12 mb-4 animate-bounce text-accent" />
                    <p className="text-lg font-semibold">
                        No schedules found for this day.
                    </p>
                    <p className="text-sm">
                        You can auto-assign staff using the button above.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-300 rounded">
                        <thead className="bg-accent text-background">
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
                                        <tr className="bg-accent/75 font-semibold text-center text-background">
                                            <td colSpan={9} className="p-2">
                                                {stationName}
                                            </td>
                                        </tr>
                                        {schedules.map((s, i) => (
                                            <tr
                                                key={i}
                                                className="hover:bg-accent/60 hover:text-background">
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
                                                        s.timeOut,
                                                    )}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(
                                                        s.breakStart,
                                                    )}
                                                </td>
                                                <td className="p-2 border">
                                                    {formatTime24to12(
                                                        s.breakEnd,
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
                                                        className="bg-accent text-white hover:bg-accent/90 h-7 w-7"
                                                        size="icon"
                                                        onClick={() => {
                                                            setEditStaffScheduleId(
                                                                s.staffId,
                                                            )
                                                            setEditStaffFullName(
                                                                s.fullName,
                                                            )
                                                            setScheduleId(
                                                                s.scheduleId,
                                                            )
                                                        }}>
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </Fragment>
                                ),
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
