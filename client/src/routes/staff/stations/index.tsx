import {useEffect, useState} from "react"
import {createFileRoute, useLoaderData} from "@tanstack/react-router"
import {Info, EllipsisVertical, Users, Workflow} from "lucide-react"
import {Button} from "@/components/ui/button"
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {useQuery} from "@tanstack/react-query"
import StationDetailsModal from "@/components/station/StationDetailsModal"
import StationTable from "@/components/station/StationTable"
import {fetchAllAssignmentByStationId} from "@/services/assignment.service"
import {Badge} from "@/components/ui/badge"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {fetchStaffAssignedToStationAsync} from "@/services/staff.service"

export const Route = createFileRoute("/staff/stations/")({
    component: RouteComponent,
})

function RouteComponent() {
    const {userId} = useLoaderData({from: "/staff"})
    const [activeStation, setActiveStation] = useState<string | undefined>()
    const [viewStation, setViewStation] = useState<string | null>(null)

    const {data: stationAssignments} = useQuery({
        queryKey: ["stationAssignments", activeStation],
        queryFn: () => fetchAllAssignmentByStationId(activeStation!),
        enabled: !!activeStation,
    })

    const headers = ["Position", "Side Duty", "Created At"]

    const {data: response} = useQuery({
        queryKey: ["stations"],
        queryFn: () => fetchStaffAssignedToStationAsync(userId),
    })

    useEffect(() => {
        if (response?.data?.length && !activeStation) {
            setActiveStation(response.data[0].stationId)
        }
    }, [response, activeStation])

    return (
        <>
            <div className="flex-1 min-w-0 p-2 sm:p-4 space-y-4">
                {/* Header */}
                <div>
                    <h1 className="text-lg sm:text-2xl font-semibold">
                        Station Management
                    </h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                        Manage stations and assignments
                    </p>
                </div>
                {/* Stations Tabs */}
                <Card className="border-accent/20 gap-0 pt-3 pb-4 rounded-md shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                            <CardTitle className="flex items-center gap-2 text-sm sm:text-md">
                                <Workflow className="h-4 w-4 text-accent" />
                                Stations
                            </CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <Tabs
                            value={activeStation}
                            onValueChange={setActiveStation}>
                            {/* Scroll container for mobile */}
                            <div className="overflow-x-auto sm:overflow-visible overflow-y-hidden scrollbar-hide">
                                <TabsList className="flex flex-nowrap sm:flex-wrap gap-2 bg-transparent p-0 h-auto whitespace-nowrap">
                                    {response?.data?.map((s) => (
                                        <TabsTrigger
                                            key={s.stationId}
                                            value={s.stationId}
                                            className="shrink-0 min-w-32 sm:min-w-40 flex items-center justify-between px-3 py-2 rounded-md border border-accent/20 bg-accent text-background 
                    data-[state=active]:bg-background data-[state=active]:text-accent data-[state=active]:shadow hover:bg-accent/90 transition">
                                            <span className="truncate text-xs sm:text-sm font-medium">
                                                {s.stationName}
                                            </span>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-6 w-6">
                                                        <EllipsisVertical
                                                            size={14}
                                                        />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            setViewStation(
                                                                s.stationId,
                                                            )
                                                        }>
                                                        <Info
                                                            size={14}
                                                            className="mr-2"
                                                        />{" "}
                                                        View
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>
                        </Tabs>
                    </CardContent>
                </Card>
                {/* Assignments */}
                <Card className="border-accent/20 gap-0 pt-3 pb-4 rounded-md">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center justify-between gap-2 text-sm sm:text-md">
                            <div className="flex flex-row items-center gap-2">
                                <Users className="h-4 w-4 text-accent" />
                                Station Assignments
                            </div>
                            {activeStation && (
                                <Badge
                                    variant="outline"
                                    className="ml-2 text-xs bg-accent/10">
                                    {stationAssignments?.data.length || 0}
                                    <span>positions</span>
                                </Badge>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stationAssignments?.data?.length ? (
                            <>
                                {/* Desktop Table */}
                                <div className="hidden sm:block">
                                    <StationTable
                                        headers={headers}
                                        values={stationAssignments.data}
                                    />
                                </div>
                                {/* Mobile Cards */}
                                <div className="grid gap-3 sm:hidden">
                                    {stationAssignments.data.map(
                                        (assignment) => (
                                            <div
                                                key={assignment.assignmentId}
                                                className="border border-accent/20 rounded-md p-3 shadow-sm bg-background">
                                                <h3 className="text-sm font-semibold">
                                                    {assignment.position}
                                                </h3>
                                                <p className="text-xs text-muted-foreground">
                                                    SideDuty:
                                                    {assignment.sideDuty}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-6">
                                No positions assigned
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {viewStation && (
                <StationDetailsModal
                    stationId={viewStation}
                    open
                    onOpenChange={(o) => !o && setViewStation(null)}
                />
            )}
        </>
    )
}
