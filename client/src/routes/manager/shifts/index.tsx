import {AddShiftModal} from "@/components/shift/AddShiftModal"
import ShiftTable from "@/components/shift/ShiftTable"
import {Input} from "@/components/ui/input"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationPrevious,
    PaginationLink,
    PaginationNext,
} from "@/components/ui/pagination"
import {fetchAllShiftsAsync} from "@/services/shift.service"
import type {ShiftProps} from "@/types/shift.type"
import {useQuery} from "@tanstack/react-query"
import {createFileRoute} from "@tanstack/react-router"
import {Loader2} from "lucide-react"
import {useEffect, useState, type ChangeEvent} from "react"

export const Route = createFileRoute("/manager/shifts/")({
    component: RouteComponent,
})

function RouteComponent() {
    const [page, setPage] = useState<number>(1)
    const [search, setSearch] = useState<ShiftProps[]>([])

    const {isPending, data: response} = useQuery({
        queryKey: ["shifts", page],
        queryFn: () => fetchAllShiftsAsync(page, 10),
    })

    const totalCount = response?.data.totalCount ?? 0
    const totalPages = Math.ceil(totalCount / 10)

    const headers: string[] = [
        "Shift Name",
        "Time In",
        "Time Out",
        "Break Start",
        "Break End",
        "Created At",
        "Action",
    ]

    // Pagination grouping
    const groupSize = 5
    const currentGroup = Math.floor((page - 1) / groupSize)
    const startPage = currentGroup * groupSize + 1
    const endPage = Math.min(startPage + groupSize - 1, totalPages)
    const prevGroupPage = Math.max(1, startPage - groupSize)
    const nextGroupPage = Math.min(totalPages, startPage + groupSize)

    const onPrevious = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        if (page > groupSize) setPage(prevGroupPage)
    }

    const onNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault()
        if (startPage + groupSize <= totalPages) setPage(nextGroupPage)
    }

    const onClick = (
        e: React.MouseEvent<HTMLAnchorElement>,
        pageNumber: number,
    ) => {
        e.preventDefault()
        setPage(pageNumber)
    }

    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value.toLowerCase()
        const filtered =
            response?.data.items.filter((item) =>
                item.shiftName.toLowerCase().includes(term),
            ) ?? []
        setSearch(filtered)
    }

    useEffect(() => {
        if (response?.data.items) {
            setSearch(response.data.items)
        }
    }, [response])

    if (isPending)
        return (
            <div className="flex-1 h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )

    return (
        <div className="w-screen flex flex-col px-10 py-4">
            <div className="flex flex-row justify-between my-4">
                <div>
                    <h1 className="text-2xl font-semibold">Shift Management</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage shift records and breaks
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Input
                        type="text"
                        placeholder="Search by shift name"
                        onChange={handleSearch}
                        className="w-64"
                    />
                    <AddShiftModal />
                </div>
            </div>

            {/* Table */}
            <ShiftTable headers={headers} values={search} />

            {/* Footer info */}
            <p className="text-sm text-muted-foreground mb-2">
                Showing {search.length} of {totalCount} results
            </p>

            {/* Pagination */}
            <Pagination className="mt-auto">
                <PaginationContent>
                    <PaginationItem>
                        <PaginationPrevious
                            href="#"
                            aria-disabled={page <= groupSize}
                            onClick={onPrevious}
                        />
                    </PaginationItem>

                    <PaginationItem>
                        {Array.from(
                            {length: endPage - startPage + 1},
                            (_, i) => startPage + i,
                        ).map((pageNumber) => (
                            <PaginationLink
                                key={pageNumber}
                                href="#"
                                isActive={page === pageNumber}
                                onClick={(e) => onClick(e, pageNumber)}
                                className={`${
                                    page === pageNumber
                                        ? "bg-accent text-background font-semibold"
                                        : ""
                                }`}>
                                {pageNumber}
                            </PaginationLink>
                        ))}
                    </PaginationItem>

                    <PaginationItem>
                        <PaginationNext
                            href="#"
                            aria-disabled={startPage + groupSize > totalPages}
                            onClick={onNext}
                        />
                    </PaginationItem>
                </PaginationContent>
            </Pagination>
        </div>
    )
}
