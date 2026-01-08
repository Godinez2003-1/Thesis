import {Role, Status, type StaffProps} from "@/types/staff.type"
import {Info, Pencil, Trash} from "lucide-react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {deleteStaffByIdAsync} from "@/services/staff.service"
import {showDeleteConfirmation} from "@/utils/dialog.util"
import {EditStaffModal} from "./EditStaffModal"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table"
import {Button} from "../ui/button"
import {useState} from "react"
import {Badge} from "../ui/badge"
import {StaffDetailDialog} from "./StaffDetailDialog"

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
                    <TableRow>
                        {headers.map((header) => (
                            <TableHead key={header}>{header}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {values.map((value) => {
                        const isAvailable = value.status === 0

                        return (
                            <TableRow key={value.staffId}>
                                <TableCell>{value.firstName}</TableCell>
                                <TableCell>{value.middleName}</TableCell>
                                <TableCell>{value.lastName}</TableCell>
                                <TableCell>{value.email}</TableCell>

                                <TableCell>
                                    <Badge
                                        className={
                                            isAvailable
                                                ? "bg-green-100 text-green-700 hover:bg-green-100"
                                                : "bg-red-100 text-red-700 hover:bg-red-100"
                                        }>
                                        {" "}
                                        {Status[value.status]}{" "}
                                    </Badge>
                                </TableCell>

                                <TableCell>{Role[value.role]}</TableCell>

                                <TableCell className="flex gap-1">
                                    {/* EDIT */}
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 bg-blue-700"
                                        onClick={() =>
                                            setEditStaffId(value.staffId)
                                        }>
                                        <Pencil className="h-4 w-4" />
                                    </Button>

                                    {/* DELETE */}
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 bg-red-700"
                                        onClick={async () => {
                                            const res =
                                                await showDeleteConfirmation()
                                            if (!res.isConfirmed) return
                                            await mutateAsync(value.staffId)
                                        }}>
                                        <Trash className="h-4 w-4" />
                                    </Button>

                                    {/* VIEW */}
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 bg-green-700"
                                        onClick={() =>
                                            setViewStaffId(value.staffId)
                                        }>
                                        <Info className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>

            {editStaffId && (
                <EditStaffModal
                    staffId={editStaffId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setEditStaffId(null)
                    }}
                />
            )}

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
