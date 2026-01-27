import {createFileRoute} from "@tanstack/react-router"
import {Badge} from "@/components/ui/badge"

import {Label} from "@/components/ui/label"
import {User, Mail, Key, Lock} from "lucide-react"
import {useState} from "react"

export const Route = createFileRoute("/profile/")({
    component: ProfilePage,
})

const mockStaffData = {
    firstName: "John",
    middleName: "Michael",
    lastName: "Doe",
    email: "john.doe@company.com",
    username: "johndoe",
    role: "Manager",
}

function ProfilePage() {
    const [formData, setFormData] = useState(mockStaffData)

    const initials = `${formData.firstName[0]}${formData.lastName[0]}`

    return (
        <div className="px-10 py-4 flex-1">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="mb-4">
                    <h1 className="text-2xl font-semibold">Profile Settings</h1>
                    <p className="text-muted-foreground text-sm">
                        Manage your personal and account information
                    </p>
                </div>
            </div>

            {/* Profile Overview */}
            <div className="p-4 my-4 border border-accent rounded-md">
                <div className="flex items-center gap-4 ">
                    <div className="h-14 w-14 rounded-full bg-accent flex items-center justify-center text-lg font-semibold text-accent-foreground">
                        {initials}
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-semibold">
                            {formData.firstName} {formData.lastName}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {formData.email}
                        </p>
                    </div>
                    <Badge className="bg-accent text-sm">{formData.role}</Badge>
                </div>
            </div>

            {/* Personal Info */}
            <div>
                <div className="">
                    <h2 className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Personal Information
                    </h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                    <InfoField label="First Name" icon={User} />
                    <InfoField label="Middle Name" icon={User} />
                    <InfoField label="Last Name" icon={User} />
                    <InfoField label="Email" icon={Mail} />
                </div>
            </div>

            {/* Account Info */}
            <div className="mt-8">
                <h2>
                    <h2 className="flex items-center gap-2">
                        <Key className="h-5 w-5" />
                        Account Information
                    </h2>
                </h2>
                <div>
                    <InfoField label="Username" icon={Key} />
                    <InfoField label="Change Password" icon={Lock} />
                </div>
            </div>
        </div>
    )
}

/* ----------------------------- */
/* Reusable Info Field Component */
/* ----------------------------- */

function InfoField({
    label,
    icon: Icon,
}: {
    label: string
    icon?: React.ElementType
}) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center gap-2">
                {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                <Label className="text-sm text-muted-foreground">{label}</Label>
            </div>
        </div>
    )
}
