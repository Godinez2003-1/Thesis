import {Button} from "../ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../ui/dialog"
import {useQuery} from "@tanstack/react-query"
import {fetchStationByIdAsync} from "@/services/station.service"

type ViewProps = {
    stationId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export default function StationDetailsModal({
    stationId,
    open,
    onOpenChange,
}: ViewProps) {
    const {
        data: response,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["station", stationId],
        queryFn: () => fetchStationByIdAsync(stationId),
        enabled: !!stationId, // only fetch if we have a stationId
    })

    console.log(response?.data)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Station Details</DialogTitle>
                </DialogHeader>

                <div className="mt-4">
                    {isLoading ? (
                        <p className="text-center py-4">
                            Loading station details...
                        </p>
                    ) : isError ? (
                        <p className="text-red-500 text-center py-4">
                            {(error as any)?.message ||
                                "Failed to load station details"}
                        </p>
                    ) : (
                        <dl className="space-y-2">
                            <div className="flex flex-col">
                                <dt className="text-sm font-medium text-gray-500">
                                    Station Name
                                </dt>
                                <dd className="text-gray-900">
                                    {response?.data.stationName}
                                </dd>
                            </div>

                            <div className="flex flex-col">
                                <dt className="text-sm font-medium text-gray-500">
                                    Created At
                                </dt>
                                <dd className="text-gray-900">
                                    {response?.data.createdAt
                                        ? new Date(
                                              response.data.createdAt
                                          ).toLocaleString()
                                        : "-"}
                                </dd>
                            </div>

                            {/* Add more readonly fields here if needed */}
                        </dl>
                    )}
                </div>

                <DialogFooter className="mt-6">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
