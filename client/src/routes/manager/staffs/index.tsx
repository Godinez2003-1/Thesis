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
import {useQuery} from "@tanstack/react-query"
import {createFileRoute} from "@tanstack/react-router"
import {Box, Loader2} from "lucide-react"
import {useState, type ChangeEvent} from "react"
import {useDebounce} from "use-debounce"

export const Route = createFileRoute("/manager/staffs/")({
    component: RouteComponent,
})

function RouteComponent() {
    const [page, setPage] = useState<number>(1)
    const [search, setSearch] = useState<string>("")
    const [debouncedSearch] = useDebounce(search, 1000)

    const {isPending, data: response} = useQuery({
        queryKey: ["staffs", page, debouncedSearch],
        queryFn: async () =>
            await fetchAllStaffAsync(page, 10, debouncedSearch),
    })

    const totalPages = Math.ceil((response?.data.totalCount ?? 0) / 10)

    const headers: string[] = [
        "FirstName",
        "MiddleName",
        "LastName",
        "Email",
        "Role",
        "Actions",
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
        pageNumber: number,
    ) => {
        e.preventDefault()
        setPage(pageNumber)
    }
    const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
        setPage(1)
    }

    if (isPending)
        return (
            <div className="flex-1 h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )

    return (
        <div className="w-screen flex flex-col px-10 py-2">
            <div className="flex flex-row justify-between my-4">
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
                        value={search}
                        onChange={handleSearch}
                        className="w-64"
                    />
                    <AddStaffModal />
                </div>
            </div>
            {response && response.data.totalCount > 0 ? (
                <>
                    <StaffTable
                        headers={headers}
                        values={response?.data.items ?? []}
                    />

                    <p className="text-sm text-muted-foreground mb-2">
                        Showing {response?.data.totalCount === 0 ? 0 : page}–
                        {response?.data.items.length} of{" "}
                        {response?.data.totalCount} results
                    </p>

                    <Pagination className="mt-auto">
                        <PaginationContent>
                            {/* « Jump back by 5 */}
                            <PaginationItem>
                                <PaginationPrevious
                                    href="#"
                                    aria-disabled={page <= groupSize}
                                    className="hover:bg-accent hover:text-background"
                                    onClick={onPrevious}
                                />
                            </PaginationItem>

                            {/* Page Numbers (1–5, 6–10, ...) */}
                            {Array.from(
                                {length: endPage - startPage + 1},
                                (_, i) => startPage + i,
                            ).map((pageNumber) => {
                                const isActive = page === pageNumber

                                return (
                                    <PaginationItem key={pageNumber}>
                                        <PaginationLink
                                            href="#"
                                            isActive={isActive}
                                            className={`
                    transition-colors
                    ${
                        isActive
                            ? "bg-accent text-background hover:bg-accent/80 hover:text-background"
                            : "hover:bg-accent hover:text-background"
                    }
                `}
                                            onClick={(e) =>
                                                onClick(e, pageNumber)
                                            }>
                                            {pageNumber}
                                        </PaginationLink>
                                    </PaginationItem>
                                )
                            })}

                            {/* » Jump forward by 5 */}
                            <PaginationItem>
                                <PaginationNext
                                    href="#"
                                    aria-disabled={
                                        startPage + groupSize > totalPages
                                    }
                                    className="hover:bg-accent hover:text-background"
                                    onClick={onNext}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                    <Box className="w-16 h-16 mb-4 text-accent" />{" "}
                    {/* Empty box icon */}
                    <p className="text-lg font-semibold">No staff found</p>
                    <p className="text-sm">
                        You can add new staff using the "Add Staff" button
                        above.
                    </p>
                </div>
            )}
        </div>
    )
}
