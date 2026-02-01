import {
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
    Table,
} from "../ui/table"
import {useState} from "react"
import EditStationModal from "./EditStationModal"
import StationDetailsModal from "./StationDetailsModal"
import type {StationAssignmentProps} from "@/types/station.type"
import {Badge} from "../ui/badge"

export default function StationTable({
    headers,
    values,
}: {
    headers: string[]
    values: StationAssignmentProps[]
}) {
    const [viewStationId, setViewStationId] = useState<string | null>(null)
    const [editStationId, setEditStationId] = useState<string | null>(null)

    return (
        <>
            <Table className="border-collapse w-full">
                <TableHeader className="bg-accent text-background">
                    <TableRow>
                        {headers.map((header) => (
                            <TableHead
                                key={header}
                                className="py-2 px-3 text-left font-medium border-b border-accent/40">
                                {header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {values &&
                        values.map((value, index) => (
                            <TableRow
                                key={index}
                                className="hover:bg-accent/60 hover:text-background transition-colors">
                                <TableCell className="py-2 px-3">
                                    {value.position}
                                </TableCell>
                                <TableCell className="py-2 px-3">
                                    {value.sideDuty}
                                </TableCell>
                                <TableCell className="py-2 px-3">
                                    <Badge className="bg-accent text-background transition-colors">
                                        {new Date(
                                            value.createdAt,
                                        ).toLocaleDateString()}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                </TableBody>
            </Table>

            {viewStationId && (
                <StationDetailsModal
                    stationId={viewStationId}
                    open={true}
                    onOpenChange={(open) => {
                        if (!open) setViewStationId(null)
                    }}
                />
            )}

            {editStationId && (
                <EditStationModal
                    stationId={editStationId}
                    open={true}
                    onOpenChange={(open: boolean) => {
                        if (!open) setEditStationId(null)
                    }}
                />
            )}
        </>
    )
}
