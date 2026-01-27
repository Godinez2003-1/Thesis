import {Dialog, DialogContent} from "@/components/ui/dialog"
import {fetchStaffByIdAsync} from "@/services/staff.service"
import {Role, Status} from "@/types/staff.type"
import {useQuery} from "@tanstack/react-query"
import clsx from "clsx"
import {User, Briefcase, CheckCircle, XCircle, Mail} from "lucide-react"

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

    const staff = response?.data

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg w-full rounded-md shadow-2xl p-0 overflow-hidden bg-white dark:bg-gray-900">
                {/* Header */}
                <div className="bg-linear-to-r from-accent/90 to-accent p-6 flex flex-col items-center text-white">
                    <div className="w-28 h-28 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold shadow-lg mb-4">
                        {staff?.firstName?.[0] ?? "?"}
                    </div>
                    <h2 className="text-2xl font-extrabold">
                        {staff
                            ? `${staff.firstName} ${staff.lastName}`
                            : "Loading..."}
                    </h2>
                    {staff?.email && (
                        <p className="text-sm text-white/80 mt-1 flex items-center gap-2">
                            <Mail className="w-4 h-4" /> {staff.email}
                        </p>
                    )}
                </div>

                {/* Info Cards */}
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800">
                    {isPending ? (
                        <SkeletonDetail rows={4} />
                    ) : (
                        <>
                            <InfoCard
                                label="Middle Name"
                                value={staff?.middleName}
                                icon={<User className="w-4 h-4" />}
                            />
                            <InfoCard
                                label="Status"
                                value={staff ? Status[staff.status] : "-"}
                                color={
                                    staff?.status === Status.Available
                                        ? "green"
                                        : "gray"
                                }
                                icon={
                                    staff?.status === Status.Available ? (
                                        <CheckCircle className="w-4 h-4" />
                                    ) : (
                                        <XCircle className="w-4 h-4" />
                                    )
                                }
                            />
                            <InfoCard
                                label="Role"
                                value={staff ? Role[staff.role] : "-"}
                                color="blue"
                                icon={<Briefcase className="w-4 h-4" />}
                            />
                            <InfoCard
                                label="Email"
                                value={staff?.email}
                                icon={<Mail className="w-4 h-4" />}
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
    color = "gray",
    icon,
}: {
    label: string
    value?: string
    color?: "gray" | "green" | "blue" | "red" | "yellow"
    icon?: React.ReactNode
}) {
    if (!value) value = "-"

    const badgeClasses = clsx(
        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold",
        color === "green" &&
            "bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100",
        color === "blue" &&
            "bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100",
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
                {icon} {value}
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
