import {
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
    Table,
} from "../ui/table"
import {Button} from "../ui/button"
import {Info, Pencil, Trash} from "lucide-react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {showDeleteConfirmation} from "@/utils/dialog.util"
import type {ShiftProps} from "@/types/shift.type"
import {formatTime24to12} from "@/utils/formatTime"
import {deleteShiftByIdAsync} from "@/services/shift.service"
import {useState} from "react"
import {ShiftDetailDialog} from "./ShiftDetailDialog"
import {EditShiftModal} from "./EditShiftModal"
import {toast} from "sonner"

export default function ShiftTable({
    headers,
    values,
}: {
    headers: string[]
    values: ShiftProps[]
}) {
    const queryClient = useQueryClient()
    const {mutateAsync} = useMutation({
        mutationFn: deleteShiftByIdAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["shifts"]})
            toast.success("Shift deleted successfully", {
                description: "The shift has been deleted.",
            })
        },
    })
    const [viewShiftId, setViewShiftId] = useState<string | null>(null)
    const [editShiftId, setEditShiftId] = useState<string | null>(null)

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        {headers.map((header) => (
                            <TableHead key={header}>{header}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {values.map((value) => {
                        return (
                            <TableRow key={value.shiftId}>
                                <TableCell>{value.shiftName}</TableCell>
                                <TableCell>
                                    {formatTime24to12(value.timeIn)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(value.timeOut)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(value.breakStart)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(value.breakEnd)}
                                </TableCell>

                                <TableCell>
                                    {new Date(
                                        value.createdAt
                                    ).toLocaleDateString()}
                                </TableCell>
                                <TableCell className="flex items-center gap-1">
                                    <TableCell className="flex gap-1 p-0">
                                        <Button
                                            size="icon"
                                            className="h-7 w-7 bg-blue-700"
                                            onClick={() =>
                                                setEditShiftId(value.shiftId)
                                            }>
                                            <Pencil className="h-4 w-4" />
                                        </Button>

                                        <Button
                                            size="icon"
                                            className="h-7 w-7 p-0 mx-1 bg-red-700"
                                            onClick={async () => {
                                                const response =
                                                    await showDeleteConfirmation()
                                                if (!response.isConfirmed)
                                                    return
                                                await mutateAsync(value.shiftId)
                                            }}>
                                            <Trash className="h-4 w-4" />
                                        </Button>

                                        <Button
                                            size="icon"
                                            className="h-7 w-7 p-0 bg-green-700"
                                            onClick={() => {
                                                setViewShiftId(value.shiftId)
                                            }}>
                                            <Info className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
            {viewShiftId && (
                <ShiftDetailDialog
                    shiftId={viewShiftId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setViewShiftId(null)
                    }}
                />
            )}

            {editShiftId && (
                <EditShiftModal
                    shiftId={editShiftId}
                    open={true}
                    onOpenChange={(open: boolean) => {
                        if (!open) setEditShiftId(null)
                    }}
                />
            )}
        </>
    )
}
