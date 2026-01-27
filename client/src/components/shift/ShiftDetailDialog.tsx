import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {fetchShiftByIdAsync} from "@/services/shift.service"
import {useQuery} from "@tanstack/react-query"
import {Clock, Calendar, Tag} from "lucide-react"
import clsx from "clsx"

type DetailsProps = {
    shiftId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function ShiftDetailDialog({shiftId, open, onOpenChange}: DetailsProps) {
    const {isPending, data: response} = useQuery({
        queryKey: ["shifts", shiftId],
        queryFn: () => fetchShiftByIdAsync(shiftId),
        enabled: open,
    })

    const shift = response?.data

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md rounded-3xl shadow-2xl p-0 overflow-hidden bg-white dark:bg-gray-900">
                {/* Header */}
                <div className="bg-accent p-6 flex flex-col items-center text-white">
                    <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold shadow-lg mb-4">
                        {shift?.shiftName?.[0] ?? "?"}
                    </div>
                    <h2 className="text-2xl font-extrabold">
                        {shift?.shiftName ?? "Loading..."}
                    </h2>
                </div>

                {/* Info Cards */}
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800">
                    {isPending ? (
                        <SkeletonDetail rows={3} />
                    ) : (
                        <>
                            <InfoCard
                                label="Time In"
                                value={shift?.timeIn ?? "-"}
                                icon={<Clock className="w-4 h-4" />}
                            />
                            <InfoCard
                                label="Time Out"
                                value={shift?.timeOut ?? "-"}
                                icon={<Clock className="w-4 h-4" />}
                            />
                            <InfoCard
                                label="Break Start"
                                value={shift?.breakStart ?? "-"}
                                icon={<Clock className="w-4 h-4" />}
                            />
                            <InfoCard
                                label="Break End"
                                value={shift?.breakEnd ?? "-"}
                                icon={<Clock className="w-4 h-4" />}
                            />
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}

function InfoCard({
    label,
    value,
    icon,
    color = "gray",
}: {
    label: string
    value?: string
    icon?: React.ReactNode
    color?: "gray" | "blue" | "green" | "red" | "yellow"
}) {
    const badgeClasses = clsx(
        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold",
        color === "blue" &&
            "bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100",
        color === "green" &&
            "bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100",
        color === "red" &&
            "bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100",
        color === "yellow" &&
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100",
        color === "gray" &&
            "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100"
    )

    return (
        <div className="flex flex-col bg-white dark:bg-gray-900 rounded-xl p-4 shadow hover:shadow-lg transition-shadow duration-200 border border-gray-200 dark:border-gray-700">
            <span className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1">
                {label}
            </span>
            <span className={badgeClasses + " mt-2"}>
                {icon} {value ?? "-"}
            </span>
        </div>
    )
}

function SkeletonDetail({rows}: {rows: number}) {
    return (
        <>
            {Array.from({length: rows}).map((_, idx) => (
                <div
                    key={idx}
                    className="flex flex-col bg-gray-200 dark:bg-gray-700 rounded-xl p-4 animate-pulse">
                    <div className="h-4 w-24 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
                    <div className="h-5 w-32 bg-gray-300 dark:bg-gray-500 rounded"></div>
                </div>
            ))}
        </>
    )
}
