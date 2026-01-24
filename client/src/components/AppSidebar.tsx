import type {RouteProps} from "@/types/route.type"
import {Link} from "@tanstack/react-router"
import {
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarFooter,
    Sidebar,
} from "./ui/sidebar"

export function AppSidebar({routes}: {routes: RouteProps[]}) {
    return (
        <Sidebar>
            <SidebarHeader />
            <div className="image-container flex justify-center px-10 py-8 mb-4 border-b-2 border-gray-200">
                <img src="../../public/logo.png" alt="" className="" />
            </div>
            <SidebarContent>
                <SidebarGroup />

                {routes.map((route) => {
                    return (
                        <Link
                            key={route.to}
                            to={route.to}
                            className={`
                                w-[85%]
                flex justify-start gap-2 ml-4 p-2 rounded-md
                ${route.isActive ? "bg-accent text-white font-semibold" : "text-gray-700 hover:bg-gray-200"}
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
