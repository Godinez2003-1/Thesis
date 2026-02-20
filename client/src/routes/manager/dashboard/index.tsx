import {createFileRoute} from "@tanstack/react-router"
import {useState} from "react"

export const Route = createFileRoute("/manager/dashboard/")({
    component: SchedulingDashboard,
})

function SchedulingDashboard() {
    const [timeRange, setTimeRange] = useState("week")

    const stats = {
        totalAppointments: 1247,
        pendingApprovals: 38,
        completedToday: 24,
        cancelledThisMonth: 52,

        todayTotal: 42,
        todayCompleted: 24,
        todayPending: 12,
        todayCancelled: 6,

        averagePerDay: 28,
        peakHourBookings: 78,
        noShowRate: 8,
        rescheduleRate: 12,
        avgDuration: 45,
        totalHoursBooked: 632,

        activeStaff: 12,
        totalStaff: 15,
        appointmentsPerStaff: 83,

        morningSlots: 312,
        afternoonSlots: 578,
        eveningSlots: 357,

        confirmed: 892,
        pending: 141,
        completed: 1236,
        cancelled: 84,
        noShow: 67,
    }

    const StatCard = ({title, value, subtitle, icon, color}: any) => (
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium mb-1">
                        {title}
                    </p>
                    <p className="text-4xl font-bold text-gray-800 mb-1">
                        {value.toLocaleString()}
                    </p>
                    {subtitle && (
                        <p className="text-sm text-gray-400">{subtitle}</p>
                    )}
                </div>
                <div className={`p-3 rounded-lg ${color}`}>
                    <i className={`fas ${icon} text-2xl text-white`}></i>
                </div>
            </div>
        </div>
    )

    const colorMap: Record<string, string> = {
        blue: "text-blue-600",
        green: "text-green-600",
        yellow: "text-yellow-600",
        red: "text-red-600",
        gray: "text-gray-600",
    }

    const NumberBlock = ({label, value, color = "gray"}: any) => (
        <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">
                {label}
            </p>
            <p className={`text-2xl font-bold ${colorMap[color]}`}>{value}</p>
        </div>
    )

    return (
        <div className="w-screen bg-gray-50 p-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Scheduling Analytics
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Real-time overview of all appointments
                    </p>
                </div>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Appointments"
                    value={stats.totalAppointments}
                    subtitle="All time"
                    icon="fa-calendar-check"
                    color="bg-blue-500"
                />
                <StatCard
                    title="Pending Approval"
                    value={stats.pendingApprovals}
                    subtitle="Awaiting confirmation"
                    icon="fa-clock"
                    color="bg-yellow-500"
                />
                <StatCard
                    title="Completed Today"
                    value={stats.completedToday}
                    subtitle={`Out of ${stats.todayTotal} today`}
                    icon="fa-check-circle"
                    color="bg-green-500"
                />
                <StatCard
                    title="Cancelled This Month"
                    value={stats.cancelledThisMonth}
                    subtitle="Last 30 days"
                    icon="fa-times-circle"
                    color="bg-red-500"
                />
            </div>

            {/* Today's Breakdown */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <NumberBlock
                    label="Total Today"
                    value={stats.todayTotal}
                    color="blue"
                />
                <NumberBlock
                    label="Completed"
                    value={stats.todayCompleted}
                    color="green"
                />
                <NumberBlock
                    label="Pending"
                    value={stats.todayPending}
                    color="yellow"
                />
                <NumberBlock
                    label="Cancelled"
                    value={stats.todayCancelled}
                    color="red"
                />
            </div>
        </div>
    )
}
