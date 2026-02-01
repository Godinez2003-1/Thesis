import {AppSidebar} from "@/components/AppSidebar"
import {SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar"
import {getAuthenticatedUserAsync} from "@/services/authentication.service"
import type {AuthenticatedUser} from "@/types/authentication.type"
import {
    createFileRoute,
    Outlet,
    redirect,
    useLoaderData,
    useLocation,
} from "@tanstack/react-router"
import {Calendar, Workflow} from "lucide-react"

export const Route = createFileRoute("/staff")({
    component: RouteComponent,
    loader: async () => {
        const {data} = await getAuthenticatedUserAsync()

        console.log(data)
        if (!data.userId) throw redirect({to: "/"})
        if (data.role.toLowerCase() !== "staff")
            throw redirect({to: "/manager/staffs"})
        return data
    },
})

function RouteComponent() {
    const user: AuthenticatedUser = useLoaderData({from: "/staff"})
    const location = useLocation()

    const routes = [
        {
            title: "My Schedule",
            to: "/staff/schedules",
            icon: <Calendar className="h-4 w-4" />,
            isActive: true,
        },
        {
            title: "Stations",
            to: "/staff/stations",
            icon: <Workflow className="h-4 w-4" />,
            isActive: false,
        },
    ]
    const routesWithActive = routes.map((route) => ({
        ...route,
        isActive: location.pathname.startsWith(route.to),
    }))

    return (
        <SidebarProvider>
            <AppSidebar routes={routesWithActive} user={user} />

            <main className="flex-1 min-h-screen border-0">
                {/* Mobile header */}
                <header className="md:hidden flex items-center gap-2 px-4 py-3 border-0">
                    <SidebarTrigger />
                    <h1 className="text-lg font-semibold">Dashboard</h1>
                </header>

                <Outlet />
            </main>
        </SidebarProvider>
    )
}
