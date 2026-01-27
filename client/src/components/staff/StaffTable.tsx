import {useState} from "react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {MoreHorizontal, Info, Pencil, Trash} from "lucide-react"

import {Role, Status, type StaffProps} from "@/types/staff.type"
import {deleteStaffByIdAsync} from "@/services/staff.service"
import {showDeleteConfirmation} from "@/utils/dialog.util"

import {EditStaffModal} from "./EditStaffModal"
import {StaffDetailDialog} from "./StaffDetailDialog"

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

export default function StaffTable({
    headers,
    values,
}: {
    headers: string[]
    values: StaffProps[]
}) {
    const queryClient = useQueryClient()

    const [editStaffId, setEditStaffId] = useState<string | null>(null)
    const [viewStaffId, setViewStaffId] = useState<string | null>(null)

    const {mutateAsync} = useMutation({
        mutationFn: deleteStaffByIdAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
        },
    })

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow className="bg-accent text-background rounded-r-full hover:text-background hover:bg-accent/80">
                        {headers.map((header) => (
                            <TableHead
                                key={header}
                                className="group  transition-colors">
                                {header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {values.map((value) => {
                        const isAvailable = value.status === Status.Available

                        return (
                            <TableRow
                                key={value.staffId}
                                className="transition-colors hover:bg-accent/60 hover:shadow-sm hover:text-background cursor-pointer">
                                <TableCell className="transition-colors">
                                    {value.firstName}
                                </TableCell>
                                <TableCell className="transition-colors">
                                    {value.middleName}
                                </TableCell>
                                <TableCell className="transition-colors">
                                    {value.lastName}
                                </TableCell>
                                <TableCell className="transition-colors">
                                    {value.email}
                                </TableCell>

                                <TableCell>
                                    <Badge
                                        className={`transition-colors ${
                                            isAvailable
                                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                : "bg-red-100 text-red-700 hover:bg-red-200"
                                        }`}>
                                        {Status[value.status]}
                                    </Badge>
                                </TableCell>

                                <TableCell className="hover:text-accent transition-colors">
                                    {Role[value.role]}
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
                                                    setViewStaffId(
                                                        value.staffId
                                                    )
                                                }
                                                className="group cursor-pointer transition-colors hover:bg-accent hover:text-background focus:bg-accent focus:text-background">
                                                <Info className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-background" />
                                                View details
                                            </DropdownMenuItem>

                                            {/* EDIT */}
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    setEditStaffId(
                                                        value.staffId
                                                    )
                                                }
                                                className="group cursor-pointer transition-colors hover:bg-accent hover:text-background focus:bg-accent focus:text-background">
                                                <Pencil className="mr-2 h-4 w-4 text-muted-foreground group-hover:text-background" />
                                                Edit staff
                                            </DropdownMenuItem>

                                            <DropdownMenuSeparator />

                                            {/* DELETE */}
                                            <DropdownMenuItem
                                                onClick={async () => {
                                                    const res =
                                                        await showDeleteConfirmation()
                                                    if (!res.isConfirmed) return
                                                    await mutateAsync(
                                                        value.staffId
                                                    )
                                                }}
                                                className="group cursor-pointer transition-colors text-red-600 hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700">
                                                <Trash className="mr-2 h-4 w-4 group-hover:text-red-700" />
                                                Delete staff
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
            {editStaffId && (
                <EditStaffModal
                    staffId={editStaffId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setEditStaffId(null)
                    }}
                />
            )}

            {/* VIEW DIALOG */}
            {viewStaffId && (
                <StaffDetailDialog
                    staffId={viewStaffId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setViewStaffId(null)
                    }}
                />
            )}
        </>
    )
}
