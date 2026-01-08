import {useEffect, useState} from "react"
import {createFileRoute} from "@tanstack/react-router"
import {Pencil, Info, EllipsisVertical, Trash} from "lucide-react"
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
import {set} from "zod"

export const Route = createFileRoute("/stations/")({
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
    })
    const headers: string[] = ["Position", "Side Duty", "CreatedAt"]

    const {data: response} = useQuery({
        queryKey: ["stations"],
        queryFn: () => fetchAllStationAsync(),
    })

    const {mutateAsync} = useMutation({
        mutationKey: ["stations", "delete"],
        mutationFn: deleteStationByIdAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ["stations"]})
            const updatedStations = queryClient.getQueryData<
                {stationId: string}[]
            >(["stations"])

            if (updatedStations && updatedStations.length > 0) {
                setActiveStation(updatedStations[0].stationId)
            } else {
                setActiveStation("")
            }

            queryClient.invalidateQueries({
                queryKey: [
                    "stationAssignments",
                    updatedStations?.[0]?.stationId,
                ],
            })

            toast.success("Deleted successfully", {
                description: "The station has been deleted.",
                id: "delete-station-toast",
            })
        },
    })

    const onDeleteStation = async (id: string) => {
        const response = await showDeleteConfirmation()
        if (!response.isConfirmed) return

        await mutateAsync(id)
    }

    useEffect(() => {
        if (response?.data?.length && !activeStation) {
            setActiveStation(response.data[0].stationId)
        }
    }, [response?.data, activeStation])

    return (
        <>
            <div className="p-6 space-y-6 w-screen">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold">Station Management</h1>
                </div>

                <Tabs
                    className="rounded-md flex-row w-[80vw]"
                    value={activeStation}
                    onValueChange={(value) => {
                        setActiveStation(value)
                    }}>
                    <AddStationModal />
                    <div className="overflow-x-auto">
                        <TabsList className="flex gap-2 ">
                            {response?.data &&
                                response?.data.map((s) => (
                                    <TabsTrigger
                                        key={s.stationId}
                                        value={s.stationId}
                                        className="shrink-0 bg-foreground text-white data-[state=active]:bg-white data-[state=active]:text-foreground flex items-center justify-between py-4 px-2 w-[50%]">
                                        <span>{s.stationName}</span>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    size="icon"
                                                    variant="ghost">
                                                    <EllipsisVertical
                                                        size={14}
                                                    />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem
                                                    onClick={() => {
                                                        setViewStation(
                                                            s.stationId
                                                        )
                                                    }}>
                                                    <Info
                                                        size={16}
                                                        className="mr-1"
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
                                                        size={16}
                                                        className="mr-1"
                                                    />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        onDeleteStation(
                                                            s.stationId
                                                        )
                                                    }>
                                                    <Trash
                                                        size={16}
                                                        className="mr-1"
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
                {stationAssignments?.data?.length! > 0 ? (
                    <StationTable
                        headers={headers}
                        values={stationAssignments?.data ?? []}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center text-gray-500 italic py-8">
                        <span>No positions found.</span>
                    </div>
                )}
            </div>

            {editStation && (
                <EditStationModal
                    stationId={editStation}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setEditStation(null)
                    }}
                />
            )}
            {viewStation && (
                <StationDetailsModal
                    stationId={viewStation}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setViewStation(null)
                    }}
                />
            )}
        </>
    )
}
