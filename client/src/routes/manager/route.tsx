import {AppSidebar} from "@/components/AppSidebar"
import {SidebarProvider} from "@/components/ui/sidebar"
import {getAuthenticatedUserAsync} from "@/services/authentication.service"
import type {RouteProps} from "@/types/route.type"
import {
    createFileRoute,
    Outlet,
    redirect,
    useLoaderData,
    useLocation,
} from "@tanstack/react-router"
import {Calendar, CircuitBoard, Timer, User, Workflow} from "lucide-react"
import React from "react"

export const Route = createFileRoute("/manager")({
    component: RootComponent,
    loader: async () => {
        const {data} = await getAuthenticatedUserAsync()
        if (!data.userId) throw redirect({to: "/"})
        if (data.role.toLowerCase() !== "manager")
            throw redirect({to: "/staff/schedules"})
        return data
    },
})

function RootComponent() {
    const user = useLoaderData({from: "/manager"})
    const location = useLocation()
    const routes: RouteProps[] = [
        {
            title: "Dashboard",
            to: "/manager/dashboard",
            icon: <CircuitBoard />,
            isActive: true,
        },
        {
            title: "Staffs",
            to: "/manager/staffs",
            icon: <User />,
            isActive: false,
        },
        {
            title: "Shifts",
            to: "/manager/shifts",
            icon: <Timer />,
            isActive: false,
        },
        {
            title: "Stations",
            to: "/manager/stations",
            icon: <Workflow />,
            isActive: false,
        },
        {
            title: "Schedules",
            to: "/manager/schedules",
            icon: <Calendar />,
            isActive: false,
        },
    ]

    const routesWithActive = routes.map((route) => ({
        ...route,
        isActive: location.pathname.startsWith(route.to),
    }))

    return (
        <React.Fragment>
            <SidebarProvider>
                <AppSidebar routes={routesWithActive} user={user} />
                <Outlet />
            </SidebarProvider>
        </React.Fragment>
    )
}
