import {useState} from "react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {MoreHorizontal, Info, Pencil, Trash} from "lucide-react"

import {deleteShiftByIdAsync} from "@/services/shift.service"
import {showDeleteConfirmation} from "@/utils/dialog.util"

import {EditShiftModal} from "./EditShiftModal"
import {ShiftDetailDialog} from "./ShiftDetailDialog"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table"
import {Button} from "../ui/button"
import {Badge} from "../ui/badge"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import {formatTime24to12} from "@/utils/formatTime"
import type {ShiftProps} from "@/types/shift.type"

export default function ShiftTable({
    headers,
    values,
}: {
    headers: string[]
    values: ShiftProps[]
}) {
    const queryClient = useQueryClient()

    const [editShiftId, setEditShiftId] = useState<string | null>(null)
    const [viewShiftId, setViewShiftId] = useState<string | null>(null)

    const {mutateAsync} = useMutation({
        mutationFn: deleteShiftByIdAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["shifts"]})
        },
    })

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow className="bg-accent text-background hover:bg-accent/80 transition-colors rounded-r-full">
                        {headers.map((header) => (
                            <TableHead
                                key={header}
                                className="group transition-colors">
                                {header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {values.map((shift) => {
                        return (
                            <TableRow
                                key={shift.shiftId}
                                className="transition-colors hover:bg-accent/60 hover:shadow-sm hover:text-background cursor-pointer">
                                <TableCell>{shift.shiftName}</TableCell>
                                <TableCell>
                                    {formatTime24to12(shift.timeIn)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(shift.timeOut)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(shift.breakStart)}
                                </TableCell>
                                <TableCell>
                                    {formatTime24to12(shift.breakEnd)}
                                </TableCell>

                                <TableCell>
                                    <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors">
                                        {new Date(
                                            shift.createdAt
                                        ).toLocaleDateString()}
                                    </Badge>
                                </TableCell>

                                {/* ACTIONS */}
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-8 w-8 hover:text-background hover:bg-accent transition-colors">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="w-48">
                                            {/* VIEW */}
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setViewShiftId(
                                                        shift.shiftId
                                                    )
                                                }
                                                className="group cursor-pointer transition-colors hover:bg-accent hover:text-background focus:bg-accent focus:text-background">
                                                <Info className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-background" />
                                                View details
                                            </DropdownMenuItem>

                                            {/* EDIT */}
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setEditShiftId(
                                                        shift.shiftId
                                                    )
                                                }
                                                className="group cursor-pointer transition-colors hover:bg-accent hover:text-background focus:bg-accent focus:text-background">
                                                <Pencil className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-background" />
                                                Edit shift
                                            </DropdownMenuItem>

                                            <DropdownMenuSeparator />

                                            {/* DELETE */}
                                            <DropdownMenuItem
                                                onClick={async () => {
                                                    const res =
                                                        await showDeleteConfirmation()
                                                    if (!res.isConfirmed) return
                                                    await mutateAsync(
                                                        shift.shiftId
                                                    )
                                                }}
                                                className="group cursor-pointer transition-colors text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700">
                                                <Trash className="mr-2 h-4 w-4 group-hover:text-red-700" />
                                                Delete shift
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>

            {/* EDIT MODAL */}
            {editShiftId && (
                <EditShiftModal
                    shiftId={editShiftId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setEditShiftId(null)
                    }}
                />
            )}

            {/* VIEW DIALOG */}
            {viewShiftId && (
                <ShiftDetailDialog
                    shiftId={viewShiftId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setViewShiftId(null)
                    }}
                />
            )}
        </>
    )
}
