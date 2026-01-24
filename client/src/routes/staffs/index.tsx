import {AddStaffModal} from "@/components/staff/AddStaffModal"
import StaffTable from "@/components/staff/StaffTable"
import {Input} from "@/components/ui/input"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationPrevious,
    PaginationLink,
    PaginationNext,
} from "@/components/ui/pagination"
import {fetchAllStaffAsync} from "@/services/staff.service"
import type {StaffProps} from "@/types/staff.type"
import {useQuery} from "@tanstack/react-query"
import {createFileRoute} from "@tanstack/react-router"
import {useEffect, useState, type ChangeEvent} from "react"

export const Route = createFileRoute("/staffs/")({
    component: RouteComponent,
})

function RouteComponent() {
    const [page, setPage] = useState<number>(1)

    const {isPending, data: response} = useQuery({
        queryKey: ["staffs", page],
        queryFn: async () => await fetchAllStaffAsync(page, 10),
    })

    const totalPages = Math.ceil((response?.data.totalCount ?? 0) / 10)
    const [search, setSearch] = useState<StaffProps[]>()

    const headers: string[] = [
        "FirstName",
        "MiddleName",
        "LastName",
        "Email",
        "Status",
        "Role",
        "Action",
    ]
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
        pageNumber: number
    ) => {
        e.preventDefault()
        setPage(pageNumber)
    }
    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        const searchedTerm = e.target.value.toLowerCase()
        const filtered = response?.data.items.filter((item: StaffProps) =>
            item.email.toLowerCase().includes(searchedTerm)
        )
        setSearch(filtered ?? [])
    }

    useEffect(() => {
        setSearch(response?.data.items)
    }, [response])

    if (isPending) return <p>Loading...</p>

    return (
        <div className="w-screen flex flex-col px-10 py-4">
            <div className="flex flex-row justify-between my-5">
                <div>
                    <h1 className="text-2xl font-semibold">Staff Management</h1>
                    <p className="text-sm text-muted-foreground">
                        Manage staff records and roles
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Input
                        type="email"
                        placeholder="Search email"
                        onChange={handleSearch}
                        className="w-64"
                    />
                    <AddStaffModal />
                </div>
            </div>

            <StaffTable headers={headers} values={search ?? []} />

            <p className="text-sm text-muted-foreground mb-2">
                Showing {response?.data.totalCount === 0 ? 0 : page}–
                {response?.data.items.length} of {response?.data.totalCount}{" "}
                results
            </p>

            <Pagination className="mt-auto">
                <PaginationContent>
                    {/* « Jump back by 5 */}
                    <PaginationItem>
                        <PaginationPrevious
                            href="#"
                            aria-disabled={page <= groupSize}
                            onClick={onPrevious}
                        />
                    </PaginationItem>

                    {/* Page Numbers (1–5, 6–10, ...) */}
                    <PaginationItem>
                        {Array.from(
                            {length: endPage - startPage + 1},
                            (_, i) => startPage + i
                        ).map((pageNumber) => (
                            <PaginationLink
                                key={pageNumber}
                                href="#"
                                isActive={page === pageNumber}
                                onClick={(e) => onClick(e, pageNumber)}>
                                {pageNumber}
                            </PaginationLink>
                        ))}
                    </PaginationItem>

                    {/* » Jump forward by 5 */}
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
