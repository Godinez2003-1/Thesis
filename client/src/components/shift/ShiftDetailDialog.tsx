import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {fetchShiftByIdAsync} from "@/services/shift.service"
import {useQuery} from "@tanstack/react-query"

type DetailsProps = {
    shiftId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}
export function ShiftDetailDialog({shiftId, open, onOpenChange}: DetailsProps) {
    const {isPending, data: response} = useQuery({
        queryKey: ["shifts", shiftId],
        queryFn: async () => await fetchShiftByIdAsync(shiftId),
    })

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader className="flex flex-row items-center gap-2">
                    <DialogTitle>Shift Details</DialogTitle>
                </DialogHeader>

                {isPending ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                ) : (
                    <div className="space-y-4 text-sm">
                        <Detail
                            label="Shift Name"
                            value={response?.data.shiftName!}
                        />
                        <Detail
                            label="Time In"
                            value={response?.data.timeIn!}
                        />
                        <Detail
                            label="Time Out"
                            value={response?.data.timeOut!}
                        />
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

function Detail({label, value}: {label: string; value: string}) {
    return (
        <div className="flex justify-between border-b pb-1">
            <span className="font-medium text-muted-foreground">{label}</span>
            <span>{value}</span>
        </div>
    )
}
