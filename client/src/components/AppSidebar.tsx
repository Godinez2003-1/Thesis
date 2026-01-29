import type {RouteProps} from "@/types/route.type"
import {Link, useLocation, useNavigate} from "@tanstack/react-router"
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarGroup,
    SidebarFooter,
} from "./ui/sidebar"
import {UserCircle2, LogOut} from "lucide-react"
import {cn} from "@/lib/utils" // Assuming you have a utility for class names
import {useMemo} from "react"
import {showLogoutConfirmation} from "@/utils/dialog.util"
import {logoutAsync} from "@/services/authentication.service"
import type {AuthenticatedUser} from "@/types/authentication.type"

interface AppSidebarProps {
    routes: RouteProps[]
    user?: AuthenticatedUser
}

export function AppSidebar({routes, user}: AppSidebarProps) {
    const location = useLocation()
    const navigate = useNavigate()
    // Memoize the active route check
    const activeRoute = useMemo(() => {
        return location.pathname
    }, [location.pathname])

    // Handle logo import properly (adjust based on your setup)
    const logoUrl = "/logo.png" // Assuming logo is in public folder

    const handleLogout = async () => {
        try {
            const response = await showLogoutConfirmation()
            if (!response.isConfirmed) return

            await logoutAsync()
            navigate({to: "/"})
        } catch (error) {}
    }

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
                                            : "text-muted-foreground",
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
                <div className="px-3 py-4 space-y-3">
                    {/* User Profile */}
                    <Link
                        to={
                            user?.role.toLowerCase() === "manager"
                                ? `/manager/profile/${user?.userId}`
                                : `/staff/profile/${user?.userId}`
                        }
                        aria-label="Open user profile"
                        className="
        group flex items-center gap-3 rounded-xl p-3
        bg-accent/5 hover:bg-accent/10
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
        transition-colors
      ">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <UserCircle2 className="h-10 w-10 text-accent/70" />
                            <span className="absolute inset-0 rounded-full ring-1 ring-accent/20" />
                        </div>

                        {/* User Info */}
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                                <p className="truncate text-sm font-semibold text-foreground">
                                    {user?.username}
                                </p>

                                {/* Role Badge */}
                                <span className="rounded-full px-2 py-0.5 text-[11px] font-medium bg-accent text-background">
                                    {user?.role}
                                </span>
                            </div>

                            <p className="truncate text-xs text-muted-foreground">
                                {user?.email}
                            </p>
                        </div>
                    </Link>

                    {/* Actions */}
                    <div className="space-y-1">
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="
          flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm
          text-muted-foreground
          hover:bg-destructive/10 hover:text-destructive
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
          transition-colors cursor-pointer">
                            <LogOut className="h-4 w-4" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}
