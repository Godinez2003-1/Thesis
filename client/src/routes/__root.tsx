import * as React from "react"
import {Outlet, createRootRoute, useLocation} from "@tanstack/react-router"
import {SidebarProvider} from "@/components/ui/sidebar"
import {AppSidebar} from "@/components/AppSidebar"
import type {RouteProps} from "@/types/route.type"
import {Notebook, Timer, User, Workflow} from "lucide-react"

export const Route = createRootRoute({
    component: RootComponent,
})

function RootComponent() {
    const location = useLocation()
    const title = "OptiSched"
    const routes: RouteProps[] = [
        {
            title: "Staffs",
            to: "/staffs",
            icon: <User />,
            isActive: true,
        },
        {
            title: "Shifts",
            to: "/shifts",
            icon: <Timer />,
            isActive: false,
        },
        {
            title: "Stations",
            to: "/stations",
            icon: <Workflow />,
            isActive: false,
        },
        {
            title: "Schedules",
            to: "/schedules",
            icon: <Notebook />,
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
                <AppSidebar title={title} routes={routesWithActive} />
                <Outlet />
            </SidebarProvider>
        </React.Fragment>
    )
}
