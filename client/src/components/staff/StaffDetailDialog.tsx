import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {Card, CardContent} from "@/components/ui/card"
import {fetchStaffByIdAsync} from "@/services/staff.service"
import {Role, Status} from "@/types/staff.type"
import {useQuery} from "@tanstack/react-query"
import clsx from "clsx"

type Props = {
    staffId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function StaffDetailDialog({staffId, open, onOpenChange}: Props) {
    const {isPending, data: response} = useQuery({
        queryKey: ["staff", staffId],
        queryFn: () => fetchStaffByIdAsync(staffId),
        enabled: open,
    })

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md rounded-3xl shadow-2xl p-6 bg-white dark:bg-gray-900">
                <DialogHeader className="mb-6">
                    <DialogTitle className="text-2xl font-extrabold text-center text-gray-900 dark:text-gray-100">
                        Staff Details
                    </DialogTitle>
                </DialogHeader>

                <Card className="rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-2xl">
                    <div className="flex flex-col items-center pt-6">
                        <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full mb-4 flex items-center justify-center text-gray-500 dark:text-gray-300 font-bold text-xl">
                            {response?.data?.firstName?.[0] ?? "?"}
                        </div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {response?.data
                                ? `${response.data.firstName} ${response.data.lastName}`
                                : "Loading..."}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {response?.data?.email ?? ""}
                        </p>
                    </div>

                    <CardContent className="space-y-4 mt-6 p-6">
                        {isPending ? (
                            <SkeletonDetail rows={3} />
                        ) : (
                            <>
                                <Detail
                                    label="Middle Name"
                                    value={response?.data.middleName}
                                />
                                <Detail
                                    label="Status"
                                    value={
                                        response?.data
                                            ? Status[response.data.status]
                                            : undefined
                                    }
                                    badge
                                    badgeColor={
                                        response?.data?.status ===
                                        Status.Available
                                            ? "green"
                                            : "gray"
                                    }
                                />
                                <Detail
                                    label="Role"
                                    value={
                                        response?.data
                                            ? Role[response.data.role]
                                            : undefined
                                    }
                                    badge
                                    badgeColor="blue"
                                />
                            </>
                        )}
                    </CardContent>
                </Card>
            </DialogContent>
        </Dialog>
    )
}

function Detail({
    label,
    value,
    badge = false,
    badgeColor = "gray",
}: {
    label: string
    value?: string
    badge?: boolean
    badgeColor?: "gray" | "green" | "blue" | "red" | "yellow"
}) {
    if (!value) value = "-"

    const badgeClasses = clsx(
        "px-3 py-1 rounded-full text-sm font-semibold",
        badgeColor === "green" &&
            "bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100",
        badgeColor === "blue" &&
            "bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100",
        badgeColor === "red" &&
            "bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100",
        badgeColor === "yellow" &&
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100",
        badgeColor === "gray" &&
            "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100"
    )

    return (
        <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-3">
            <span className="font-medium text-gray-600 dark:text-gray-300">
                {label}
            </span>
            {badge ? (
                <span className={badgeClasses}>{value}</span>
            ) : (
                <span className="font-semibold text-gray-800 dark:text-gray-100">
                    {value}
                </span>
            )}
        </div>
    )
}

function SkeletonDetail({rows}: {rows: number}) {
    return (
        <>
            {Array.from({length: rows}).map((_, idx) => (
                <div
                    key={idx}
                    className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-3 animate-pulse">
                    <div className="h-5 w-32 bg-gray-200 dark:bg-gray-600 rounded"></div>
                    <div className="h-5 w-40 bg-gray-300 dark:bg-gray-500 rounded"></div>
                </div>
            ))}
        </>
    )
}
