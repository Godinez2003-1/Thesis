import {Button} from "../ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../ui/dialog"
import {useQuery} from "@tanstack/react-query"
import {fetchStationByIdAsync} from "@/services/station.service"
import {Building2, Calendar, AlertCircle} from "lucide-react"
import {Separator} from "../ui/separator"
import {Skeleton} from "../ui/skeleton"
import {Card, CardContent} from "../ui/card"
import {ScrollArea} from "../ui/scroll-area"
import {format} from "date-fns"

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
        enabled: !!stationId && open,
        staleTime: 1000 * 60 * 5,
    })

    const station = response?.data

    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "PPpp")
        } catch {
            return "Invalid date"
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                {/* Header */}
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-accent/15 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-accent" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl">
                                Station Details
                            </DialogTitle>
                            <DialogDescription>
                                View complete information about this station
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <Separator />

                {/* Body */}
                <ScrollArea className="flex-1 pr-4">
                    <div className="space-y-6 py-2">
                        {isLoading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-8 w-2/3" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Separator />
                                <Skeleton className="h-28 w-full" />
                            </div>
                        ) : isError ? (
                            <Card className="border-destructive/20 bg-destructive/5">
                                <CardContent className="pt-6">
                                    <div className="flex flex-col items-center text-center space-y-3">
                                        <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                                            <AlertCircle className="h-6 w-6 text-destructive" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg">
                                                Failed to Load Station
                                            </h3>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {(error as any)?.message ??
                                                    "Unable to load station details."}
                                            </p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                window.location.reload()
                                            }>
                                            Retry
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : station ? (
                            <div className="space-y-6">
                                {/* Station Header */}
                                <div className="p-4 rounded-lg border border-accent/20 bg-accent/5">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h2 className="text-2xl font-bold">
                                                {station.stationName}
                                            </h2>
                                        </div>
                                        <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                                            {station.stationId.slice(0, 8)}…
                                        </code>
                                    </div>
                                </div>

                                {/* Info Grid */}
                                <div className="">
                                    <div className="p-4 rounded-lg border border-accent/20">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                            <Calendar className="h-4 w-4" />
                                            Created At
                                        </div>
                                        <p className="font-medium">
                                            {formatDate(station.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-10 text-center">
                                <AlertCircle className="h-12 w-12 text-muted-foreground/50 mb-3" />
                                <h3 className="font-semibold">
                                    No Station Found
                                </h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                    The requested station could not be found.
                                </p>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <Separator />

                {/* Footer */}
                <DialogFooter className="gap-2 pt-2">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="flex-1 sm:flex-none bg-accent text-background hover:bg-accent/80 hover:text-background ">
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
