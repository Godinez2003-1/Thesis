import {useEffect, useState} from "react"
import {createFileRoute} from "@tanstack/react-router"
import {
    Pencil,
    Info,
    EllipsisVertical,
    Trash,
    Users,
    Workflow,
} from "lucide-react"
import {Button} from "@/components/ui/button"
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {
    deleteStationByIdAsync,
    fetchAllStationAsync,
} from "@/services/station.service"
import AddStationModal from "@/components/station/AddStationModal"
import {showDeleteConfirmation} from "@/utils/dialog.util"
import EditStationModal from "@/components/station/EditStationModal"
import {toast} from "sonner"
import StationDetailsModal from "@/components/station/StationDetailsModal"
import StationTable from "@/components/station/StationTable"
import {fetchAllAssignmentByStationId} from "@/services/assignment.service"
import {Badge} from "@/components/ui/badge"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"

export const Route = createFileRoute("/manager/stations/")({
    component: RouteComponent,
})

function RouteComponent() {
    const queryClient = useQueryClient()
    const [activeStation, setActiveStation] = useState<string | undefined>()
    const [editStation, setEditStation] = useState<string | null>(null)
    const [viewStation, setViewStation] = useState<string | null>(null)

    const {data: stationAssignments} = useQuery({
        queryKey: ["stationAssignments", activeStation],
        queryFn: () => fetchAllAssignmentByStationId(activeStation!),
        enabled: !!activeStation,
    })

    const headers = ["Position", "Side Duty", "Created At"]

    const {data: response} = useQuery({
        queryKey: ["stations"],
        queryFn: fetchAllStationAsync,
    })

    const {mutateAsync} = useMutation({
        mutationKey: ["stations", "delete"],
        mutationFn: deleteStationByIdAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ["stations"]})
            const stations = queryClient.getQueryData<any[]>(["stations"])
            setActiveStation(stations?.[0]?.stationId)
            toast.success("Station deleted")
        },
    })

    const onDeleteStation = async (id: string) => {
        const res = await showDeleteConfirmation()
        if (res.isConfirmed) await mutateAsync(id)
    }

    useEffect(() => {
        if (response?.data?.length && !activeStation) {
            setActiveStation(response.data[0].stationId)
        }
    }, [response, activeStation])

    return (
        <>
            <div className="flex-1 min-w-0 p-4 space-y-4">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-semibold">
                        Station Management
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Manage stations and assignments
                    </p>
                </div>

                {/* Stations Tabs */}
                <Card className="border-accent/20 gap-0 pt-3 pb-4 rounded-md shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                            <CardTitle className="flex items-center gap-2 text-md">
                                <Workflow className="h-4 w-4 text-accent" />
                                Stations
                            </CardTitle>
                            <AddStationModal />
                        </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                        <Tabs
                            value={activeStation}
                            onValueChange={setActiveStation}>
                            {/* ⬇️ SCROLL CONTAINER */}
                            <div className="overflow-x-auto overflow-y-hidden">
                                <TabsList
                                    className="
                                        flex flex-nowrap gap-2
                                        bg-transparent p-0 h-auto
                                        whitespace-nowrap
                                    ">
                                    {response?.data?.map((s) => (
                                        <TabsTrigger
                                            key={s.stationId}
                                            value={s.stationId}
                                            className="
                                                shrink-0
                                                min-w-40
                                                flex items-center justify-between
                                                px-3 py-2 rounded-md
                                                border border-accent/20
                                                bg-accent text-background
                                                data-[state=active]:bg-background
                                                data-[state=active]:text-accent
                                                data-[state=active]:shadow
                                                hover:bg-accent/90
                                                transition
                                            ">
                                            <span className="truncate text-sm font-medium">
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
                                                                s.stationId
                                                            )
                                                        }>
                                                        <Info
                                                            size={14}
                                                            className="mr-2"
                                                        />
                                                        View
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            setEditStation(
                                                                s.stationId
                                                            )
                                                        }>
                                                        <Pencil
                                                            size={14}
                                                            className="mr-2"
                                                        />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            onDeleteStation(
                                                                s.stationId
                                                            )
                                                        }
                                                        className="text-destructive">
                                                        <Trash
                                                            size={14}
                                                            className="mr-2"
                                                        />
                                                        Delete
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
                        <CardTitle className="flex items-center justify-between gap-2 text-md">
                            <div className="flex flex-row items-center gap-2">
                                <Users className="h-4 w-4 text-accent" />
                                Station Assignments
                            </div>
                            {activeStation && (
                                <Badge
                                    variant="outline"
                                    className="ml-2 text-xs bg-accent/10">
                                    {stationAssignments?.data.length || 0}{" "}
                                    positions
                                </Badge>
                            )}
                        </CardTitle>
                    </CardHeader>

                    <CardContent>
                        {stationAssignments?.data?.length ? (
                            <StationTable
                                headers={headers}
                                values={stationAssignments.data}
                            />
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-6">
                                No positions assigned
                            </p>
                        )}
                    </CardContent>
                </Card>
                {/* Legend */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-accent" />
                            <span>Active Station</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-muted" />
                            <span>Inactive Station</span>
                        </div>
                    </div>
                    <span>{response?.data?.length || 0} total stations</span>
                </div>
            </div>

            {editStation && (
                <EditStationModal
                    stationId={editStation}
                    open
                    onOpenChange={(o) => !o && setEditStation(null)}
                />
            )}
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
