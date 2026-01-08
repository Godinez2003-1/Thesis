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
            <Table>
                <TableHeader>
                    <TableRow>
                        {headers.map((header) => (
                            <TableHead key={header}>{header}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {values &&
                        values.map((value, index) => {
                            return (
                                <TableRow key={index}>
                                    <TableCell>{value.position}</TableCell>
                                    <TableCell>{value.sideDuty}</TableCell>
                                    <TableCell>
                                        {new Date(
                                            value.createdAt
                                        ).toLocaleDateString()}
                                    </TableCell>
                                </TableRow>
                            )
                        })}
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
