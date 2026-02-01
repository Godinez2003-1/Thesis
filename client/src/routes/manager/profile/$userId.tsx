import {Badge} from "@/components/ui/badge"
import {fetchStaffByIdAsync} from "@/services/staff.service"
import {Role} from "@/types/staff.type"
import {useQuery} from "@tanstack/react-query"
import {createFileRoute, useLoaderData} from "@tanstack/react-router"
import {Key, User, Pencil, Loader2} from "lucide-react"
import {useState} from "react"
import {Button} from "@/components/ui/button"
import {EditProfileModal} from "@/components/staff/EditProfileModal"
import {ChangePasswordModal} from "@/components/staff/ChangePassword"

export const Route = createFileRoute("/manager/profile/$userId")({
    component: RouteComponent,
    loader: async ({params}) => {
        const {userId} = params
        return userId
    },
})

function RouteComponent() {
    const userId = useLoaderData({from: "/manager/profile/$userId"})
    const {data: user, isPending: isStaffPending} = useQuery({
        queryKey: ["staff", userId],
        queryFn: () => fetchStaffByIdAsync(userId),
    })

    const [changePasswordOpen, setChangePasswordOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)

    if (!user?.data)
        return <div className="px-6 py-8 text-center">User not found</div>

    const initials = `${user.data.firstName[0]}${user.data.lastName[0]}`
    const roleLabel = Role[Number(user.data.role)]
    const fullName = `${user.data.firstName}${
        user.data.middleName ? ` ${user.data.middleName}` : ""
    } ${user.data.lastName}`

    if (isStaffPending)
        return (
            <div className="flex-1 h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )

    return (
        <div className="flex-1 bg-gray-50">
            <div className="px-8 py-4 mx-auto space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                            Profile Details
                        </h1>
                        <p className="text-gray-500 text-sm">
                            View personal and account information
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 bg-accent text-background hover:bg-accent/80 hover:text-background cursor-pointer"
                        onClick={() => setEditOpen(true)}>
                        <Pencil className="h-4 w-4" /> Edit Profile
                    </Button>
                </div>

                {/* Profile Header Card */}
                <div className="overflow-hidden rounded-lg bg-accent/20 shadow-md hover:shadow-xl transition-shadow">
                    <div className="p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="h-24 w-24 rounded-lg bg-accent flex items-center justify-center text-2xl font-bold text-white shadow-md">
                                {initials}
                            </div>
                        </div>

                        {/* User Info */}
                        <div className="flex-1 text-center md:text-left space-y-3">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-semibold text-gray-900">
                                    {fullName}
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {user.data.email}
                                </p>
                                <div className="mt-1">
                                    <Badge className="px-3 py-1 text-xs font-semibold bg-accent text-background border border-accent shadow-sm">
                                        {roleLabel}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Personal & Account Info Grid */}
                <div className="grid gap-6 lg:grid-cols-2 rounded-md">
                    {/* Personal Info */}
                    <div className="shadow-sm hover:shadow-lg transition border border-accent rounded-md">
                        <div className="pb-3 border-b p-4">
                            <h2 className="flex items-center gap-2 text-xl">
                                <div className="h-9 w-9 rounded-lg bg-accent/20 flex items-center justify-center">
                                    <User className="h-5 w-5 text-accent" />
                                </div>
                                Personal Information
                            </h2>
                        </div>
                        <div className="p-2 space-y-2">
                            <InfoRow
                                label="First Name"
                                value={user.data.firstName}
                            />
                            <InfoRow
                                label="Middle Name"
                                value={user.data.middleName}
                            />
                            <InfoRow
                                label="Last Name"
                                value={user.data.lastName}
                            />
                            <InfoRow
                                label="Email Address"
                                value={user.data.email}
                            />
                        </div>
                    </div>

                    {/* Account Info */}
                    <div className="shadow-sm hover:shadow-lg transition rounded-md p-4 border border-accent">
                        <div className="pb-3 border-b">
                            <h2 className="flex items-center gap-2 text-xl">
                                <div className="h-9 w-9 rounded-lg bg-accent/20 flex items-center justify-center">
                                    <Key className="h-5 w-5 text-accent" />
                                </div>
                                Account Information
                            </h2>
                        </div>
                        <div className="pt-6 space-y-1">
                            <InfoRow label="Account Role" value={roleLabel} />
                            <div className="p-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-muted-foreground mb-1">
                                            Password
                                        </p>
                                        <div className="flex items-center justify-between">
                                            <span className="text-base font-semibold text-gray-900">
                                                ••••••••
                                            </span>
                                            <button
                                                className="text-sm font-medium text-accent hover:text-accent/80 transition-colors px-3 py-1.5 hover:bg-accent/10 rounded-md"
                                                onClick={() =>
                                                    setChangePasswordOpen(true)
                                                }>
                                                Change Password
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Staff Modal */}
            {user.data && (
                <EditProfileModal
                    staffId={user.data.staffId}
                    open={editOpen}
                    onOpenChange={setEditOpen}
                />
            )}

            <ChangePasswordModal
                staffId={user.data.staffId}
                open={changePasswordOpen}
                onOpenChange={setChangePasswordOpen}
            />
        </div>
    )
}

const InfoRow = ({
    label,
    value,
    icon: Icon,
    className = "",
}: {
    label: string
    value?: string
    icon?: React.ElementType
    className?: string
}) => (
    <div
        className={`flex items-start gap-3 p-2 rounded-xl hover:bg-accent/10 transition ${className}`}>
        {Icon && (
            <div className="shrink-0 h-10 w-10 rounded-lg bg-accent/20 flex items-center justify-center">
                <Icon className="h-5 w-5 text-accent" />
            </div>
        )}
        <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground mb-1">
                {label}
            </p>
            <p className="text-base font-semibold text-gray-900 truncate">
                {value || "-"}
            </p>
        </div>
    </div>
)
