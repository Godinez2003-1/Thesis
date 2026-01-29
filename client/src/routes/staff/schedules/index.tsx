import {Fragment, useMemo, useState} from "react"
import {createFileRoute, useLoaderData} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {Button} from "@/components/ui/button"
import {Separator} from "@radix-ui/react-separator"
import {Coffee, ChevronDown, Clock, Briefcase, Utensils} from "lucide-react"
import {fetchAllSchedulesByStationAsync} from "@/services/schedule.service"
import {fetchStaffRestDays} from "@/services/staff.service"
import type {ScheduleProps} from "@/types/schedule.type"
import {formatTime24to12} from "@/utils/formatTime"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export const Route = createFileRoute("/staff/schedules/")({
    component: RouteComponent,
})

function RouteComponent() {
    return <CalendarWeekView />
}

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const CalendarWeekView = () => {
    const {userId: staffId} = useLoaderData({from: "/staff"})
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())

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
    const {data: response, isLoading} = useQuery({
        queryKey: ["schedules", formattedDate],
        queryFn: () =>
            fetchAllSchedulesByStationAsync({
                date: formattedDate,
                staffId,
            }),
    })

    const {data: staffRestDays} = useQuery({
        queryKey: ["staffRestDays"],
        queryFn: () => fetchStaffRestDays(staffId),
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

    /* -------------------- RENDER -------------------- */
    return (
        // Responsive padding: smaller on mobile (px-4), larger on desktop (px-10)
        <div className="py-4 px-4 md:px-10 bg-white flex-1">
            {/* HEADER: Stack on mobile, Row on desktop */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 sm:gap-0">
                <div className="flex items-center space-x-2 font-semibold text-lg w-full sm:w-auto">
                    {/* Month Select */}
                    <Select
                        value={selectedDate.getMonth().toString()}
                        onValueChange={(value) => {
                            const d = new Date(selectedDate)
                            d.setMonth(Number(value))
                            setSelectedDate(d)
                        }}>
                        <SelectTrigger className="flex-1 sm:flex-none text-accent hover:bg-accent hover:text-background border-accent relative px-3 py-1 rounded">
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
                        <SelectTrigger className="flex-1 sm:flex-none text-accent hover:bg-accent hover:text-background border-accent relative px-3 py-1 rounded">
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
                    className="w-full sm:w-auto bg-accent text-white hover:bg-accent/70"
                    onClick={() => setSelectedDate(new Date())}>
                    Today
                </Button>
            </div>

            {/* WEEK VIEW GRID */}
            <div className="grid grid-cols-7 text-center gap-1 sm:gap-2 mb-4">
                {weekDates.map((date) => {
                    const current = date.toISOString().split("T")[0]
                    const rest1 = staffRestDays?.data.firstRestDay.split("T")[0]
                    const rest2 =
                        staffRestDays?.data.secondRestDay.split("T")[0]

                    const isRestDay = current === rest1 || current === rest2

                    const selected =
                        date.toDateString() === selectedDate.toDateString()

                    return (
                        <div
                            key={date.toDateString()}
                            className={`relative p-1 sm:p-2 rounded cursor-pointer border transition-colors duration-200 ${
                                selected
                                    ? "bg-accent text-white"
                                    : "hover:bg-accent/10"
                            }`}
                            onClick={() => setSelectedDate(date)}>
                            <div className="text-[10px] sm:text-sm font-medium uppercase sm:capitalize">
                                {/* On mobile: Mon -> M, etc. */}
                                <span className="sm:hidden">
                                    {weekDays[
                                        date.getDay() === 0
                                            ? 6
                                            : date.getDay() - 1
                                    ].charAt(0)}
                                </span>
                                <span className="hidden sm:inline">
                                    {
                                        weekDays[
                                            date.getDay() === 0
                                                ? 6
                                                : date.getDay() - 1
                                        ]
                                    }
                                </span>
                            </div>
                            <div className="text-sm sm:text-lg font-bold">
                                {date.getDate()}
                            </div>

                            {/* Coffee icon + tooltip */}

                            {isRestDay && (
                                <div className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 flex items-center gap-1 group">
                                    <Coffee
                                        className={`w-3 h-3 sm:w-4 sm:h-4 text-accent ${selected ? `text-white` : `text-accent`}`}
                                    />
                                    {/* Tooltip hidden on small screens for simplicity, or tap logic required */}
                                    <div className="absolute top-full right-0 hidden sm:group-hover:block bg-white border border-gray-300 shadow-lg rounded p-2 text-xs text-black z-50 w-max min-w-25">
                                        <div className="font-bold">Day off</div>
                                        <div
                                            key={staffRestDays?.data.staffId}
                                            className="text-justify text-xs sm:text-md"></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* WEEK NAV BUTTONS */}
            <div className="flex justify-between mb-6 gap-2">
                <Button
                    variant="outline"
                    className="flex-1 sm:flex-none border-accent text-accent hover:bg-accent hover:text-white"
                    onClick={handlePrevWeek}>
                    Prev Week
                </Button>
                <Button
                    variant="outline"
                    className="flex-1 sm:flex-none border-accent text-accent hover:bg-accent hover:text-white"
                    onClick={handleNextWeek}>
                    Next Week
                </Button>
            </div>

            <Separator className="h-px bg-gray-300 my-6" />

            {/* SCHEDULE SECTION HEADER */}
            <h2 className="font-semibold text-lg mb-4 text-center sm:text-left">
                Staff Schedules – {selectedDate.toDateString()}
            </h2>

            {isLoading ? (
                <div className="text-center py-10">Loading...</div>
            ) : response?.data?.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                    <Coffee className="w-12 h-12 mb-4 animate-bounce text-accent" />
                    <p className="text-lg font-semibold">
                        No schedules found for this day.
                    </p>
                    <p className="text-sm text-center">
                        There are currently no assigned schedules for you this
                        week.
                    </p>
                </div>
            ) : (
                <>
                    {/* -------------------- DESKTOP VIEW (TABLE) -------------------- */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="min-w-full border border-gray-300 rounded text-sm">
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
                                </tr>
                            </thead>
                            <tbody>
                                {groupedByStation.map(
                                    ({stationName, schedules}) => (
                                        <Fragment key={stationName}>
                                            <tr className="bg-accent/75 font-semibold text-center text-background hover:bg-accent/60">
                                                <td
                                                    colSpan={9}
                                                    className="p-2 px-4">
                                                    {stationName}
                                                </td>
                                            </tr>
                                            {schedules.map((s, i) => (
                                                <tr
                                                    key={i}
                                                    className={`hover:bg-accent/60 hover:text-background border-b last:border-0`}>
                                                    <td className="p-2 border">
                                                        {s.fullName}
                                                    </td>
                                                    <td className="p-2 border">
                                                        {s.shiftName}
                                                    </td>
                                                    <td className="p-2 border">
                                                        {formatTime24to12(
                                                            s.timeIn,
                                                        )}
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
                                                </tr>
                                            ))}
                                        </Fragment>
                                    ),
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* -------------------- MOBILE VIEW (CARDS) -------------------- */}
                    <div className="md:hidden space-y-6">
                        {groupedByStation.map(({stationName, schedules}) => (
                            <div key={stationName} className="space-y-3">
                                {/* Station Header */}
                                <div className="bg-accent text-white p-2 rounded font-bold text-center shadow">
                                    {stationName}
                                </div>

                                {/* Schedule Cards */}
                                {schedules.map((s, i) => (
                                    <div
                                        key={i}
                                        className="bg-white border rounded-lg shadow-sm p-4 relative">
                                        {/* Header: Name  */}
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <div className="font-bold text-lg text-gray-800">
                                                    {s.fullName}
                                                </div>
                                                <div className="text-sm text-gray-500 font-medium badge bg-gray-100 inline-block px-2 py-0.5 rounded mt-1">
                                                    {s.shiftName}
                                                </div>
                                            </div>
                                        </div>

                                        <Separator className="my-2" />

                                        {/* Time Details Grid */}
                                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm mb-3">
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-green-600" />
                                                <span className="text-gray-600">
                                                    In:
                                                </span>
                                                <span className="font-mono font-medium">
                                                    {formatTime24to12(s.timeIn)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Clock className="w-4 h-4 text-red-600" />
                                                <span className="text-gray-600">
                                                    Out:
                                                </span>
                                                <span className="font-mono font-medium">
                                                    {formatTime24to12(
                                                        s.timeOut,
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 col-span-2">
                                                <Utensils className="w-4 h-4 text-orange-500" />
                                                <span className="text-gray-600">
                                                    Break:
                                                </span>
                                                <span className="font-mono font-medium">
                                                    {formatTime24to12(
                                                        s.breakStart,
                                                    )}{" "}
                                                    -{" "}
                                                    {formatTime24to12(
                                                        s.breakEnd,
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Footer: Tasks */}
                                        <div className="bg-gray-50 p-2 rounded text-xs text-gray-700 space-y-1">
                                            <div className="flex items-start gap-2">
                                                <Briefcase className="w-3 h-3 mt-0.5 text-gray-400" />
                                                <div>
                                                    <span className="font-semibold">
                                                        Task:
                                                    </span>{" "}
                                                    {s.position || "N/A"}
                                                </div>
                                            </div>
                                            {s.sideDuty && (
                                                <div className="flex items-start gap-2">
                                                    <div className="w-3 h-3" />{" "}
                                                    {/* Spacer */}
                                                    <div>
                                                        <span className="font-semibold">
                                                            Side Duty:
                                                        </span>{" "}
                                                        {s.sideDuty}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}

export default CalendarWeekView
