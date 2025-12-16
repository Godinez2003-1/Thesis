import {
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
    Table,
} from "./ui/table"
import {Role, Status, type StaffProps} from "@/types/staff.type"
import {Button} from "./ui/button"
import {Info, Pencil, Trash} from "lucide-react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {deleteStaffByIdAsync} from "@/services/staff.service"
import {useNavigate} from "@tanstack/react-router"
import {Badge} from "./ui/badge"

export default function DataTable({
    headers,
    values,
}: {
    headers: string[]
    values: StaffProps[]
}) {
    const queryClient = useQueryClient()
    const {mutateAsync} = useMutation({
        mutationFn: deleteStaffByIdAsync,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
        },
    })
    const navigate = useNavigate()

    return (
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
                    const isAvailable = value.status == 0
                    return (
                        <TableRow key={value.staffId}>
                            <TableCell>
                                {value.firstName.substring(0, 10)}...
                            </TableCell>
                            <TableCell>
                                {value.middleName?.substring(0, 10)}...
                            </TableCell>
                            <TableCell>
                                {value.lastName.substring(0, 10)}...
                            </TableCell>
                            <TableCell>
                                {value.email.substring(0, 10)}...
                            </TableCell>

                            <TableCell>
                                <Badge
                                    className={
                                        isAvailable
                                            ? "bg-green-100 text-green-700 hover:bg-green-100"
                                            : "bg-red-100 text-red-700 hover:bg-red-100"
                                    }>
                                    {Status[value.status]}
                                </Badge>
                            </TableCell>
                            <TableCell>{Role[value.role]}</TableCell>
                            <TableCell className="flex items-center gap-1">
                                <TableCell className="flex gap-1 p-0">
                                    <Button
                                        size="icon"
                                        className="h-7 w-7 bg-blue-700"
                                        onClick={() =>
                                            navigate({
                                                to: `/staffs/${value.staffId}/edit`,
                                            })
                                        }>
                                        <Pencil className="h-4 w-4" />
                                    </Button>

                                    <Button
                                        size="icon"
                                        className="h-7 w-7 p-0 mx-1 bg-red-700"
                                        onClick={() =>
                                            mutateAsync(value.staffId)
                                        }>
                                        <Trash className="h-4 w-4" />
                                    </Button>

                                    <Button
                                        size="icon"
                                        className="h-7 w-7 p-0 bg-green-700"
                                        onClick={() =>
                                            navigate({
                                                to: `/staffs/${value.staffId}`,
                                            })
                                        }>
                                        <Info className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}
