import type {RouteProps} from "@/types/route.type"
import {Link} from "@tanstack/react-router"
import {
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarFooter,
    Sidebar,
} from "./ui/sidebar"

export function AppSidebar({
    title,
    routes,
}: {
    title: string
    routes: RouteProps[]
}) {
    return (
        <Sidebar>
            <SidebarHeader />
            <h1 className="text-center font-bold text-lg m-5">{title}</h1>
            <SidebarContent>
                <SidebarGroup />

                {routes.map((route) => {
                    return (
                        <Link
                            key={route.to}
                            to={route.to}
                            className={`
                                w-[70%]
                flex justify-start gap-2 ml-10 p-2 rounded-md
                ${route.isActive ? "bg-blue-500 text-white font-semibold" : "text-gray-700 hover:bg-gray-200"}
              `}>
                            {route.icon}
                            {route.title}
                        </Link>
                    )
                })}

                <SidebarGroup />
            </SidebarContent>
            <SidebarFooter />
        </Sidebar>
    )
}
