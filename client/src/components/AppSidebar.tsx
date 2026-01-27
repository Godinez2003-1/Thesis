import type {RouteProps} from "@/types/route.type"
import {Link, useLocation} from "@tanstack/react-router"
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarFooter,
} from "./ui/sidebar"
import {UserCircle2, LogOut, User} from "lucide-react"
import {cn} from "@/lib/utils" // Assuming you have a utility for class names
import {useMemo} from "react"

interface UserData {
    name: string
    email: string
}

interface AppSidebarProps {
    routes: RouteProps[]
    user?: UserData
    onLogout?: () => void
}

export function AppSidebar({
    routes,
    user: propUser,
    onLogout,
}: AppSidebarProps) {
    const location = useLocation()

    // Default user data
    const defaultUser: UserData = {
        name: "John Doe",
        email: "john.doe@example.com",
    }

    const user = propUser || defaultUser

    // Memoize the active route check
    const activeRoute = useMemo(() => {
        return location.pathname
    }, [location.pathname])

    // Handle logo import properly (adjust based on your setup)
    const logoUrl = "/logo.png" // Assuming logo is in public folder

    return (
        <Sidebar className="flex flex-col h-full">
            {/* Header with Logo */}
            <SidebarHeader className="px-4 py-6 border-b border-border/50">
                <div className="flex items-center justify-center">
                    <img
                        src={logoUrl}
                        alt="Company Logo"
                        className="h-12 w-auto object-contain"
                        loading="eager"
                        width={160}
                        height={48}
                    />
                </div>
            </SidebarHeader>

            {/* Navigation Links */}
            <SidebarContent className="flex-1 px-4 py-6">
                {/* Remove label prop from SidebarGroup or adjust based on actual component API */}
                <SidebarGroup className="mb-6">
                    {/* Add label as a heading element instead */}
                    <h2 className="sr-only">Navigation</h2>
                    <nav aria-label="Main navigation" className="space-y-1">
                        {routes.map((route) => {
                            const isActive = activeRoute.startsWith(route.to)

                            return (
                                <Link
                                    key={route.to}
                                    to={route.to}
                                    aria-current={isActive ? "page" : undefined}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                                        "text-sm font-medium hover:bg-accent/10 hover:text-accent-foreground",
                                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1",
                                        isActive
                                            ? "bg-accent text-background shadow-sm"
                                            : "text-muted-foreground"
                                    )}>
                                    <span className="shrink-0">
                                        {route.icon}
                                    </span>
                                    <span className="truncate">
                                        {route.title}
                                    </span>
                                </Link>
                            )
                        })}
                    </nav>
                </SidebarGroup>
            </SidebarContent>

            {/* User Section */}
            <SidebarFooter className="border-t border-border/50">
                <div className="px-4 py-4 space-y-3">
                    {/* User Profile */}
                    <div
                        className="flex items-center gap-3 p-3 rounded-lg bg-accent/5 hover:bg-accent/10 
    transition-colors cursor-default group"
                        aria-label="User profile">
                        <div className="relative">
                            <UserCircle2 className="w-10 h-10 text-accent/70" />
                            <div className="absolute inset-0 rounded-full ring-1 ring-accent/20" />{" "}
                            {/* thinner ring */}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                                {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                                {user.email}
                            </p>
                        </div>
                    </div>

                    {/* User Actions */}
                    <div className="space-y-1">
                        <Link
                            to="/profile"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm
               text-muted-foreground hover:bg-accent/10 hover:text-accent-foreground
               transition-colors focus-visible:outline-none focus-visible:ring-1
               focus-visible:ring-accent focus-visible:ring-offset-0">
                            <User className="w-4 h-4" />
                            <span>Profile</span>
                        </Link>

                        <button
                            onClick={onLogout || (() => alert("Logout"))}
                            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm
                       text-muted-foreground hover:bg-destructive/10 hover:text-destructive
                       transition-colors focus-visible:outline-none focus-visible:ring-2 
                       focus-visible:ring-ring focus-visible:ring-offset-1">
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}
