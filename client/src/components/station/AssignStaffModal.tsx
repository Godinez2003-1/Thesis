import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog"

import {Button} from "../ui/button"
import {Input} from "../ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select"
import {Label} from "../ui/label"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {
    assignStaffAsync,
    assignStaffToAssigmentAsync,
    fetchAllUnassignedStaff,
} from "@/services/staff.service"
import {
    addAssignmentAsync,
    fetchAllAssignment,
} from "@/services/assignment.service"
import {useState} from "react"
import type {AssignmentProps} from "@/types/assignment.type"
import {PlusIcon, Trash} from "lucide-react"
import {useForm} from "react-hook-form"
import {
    type CreateAssignmentInfer,
    CreateAssignmentSchema,
} from "@/shemas/assignment.schema"
import {zodResolver} from "@hookform/resolvers/zod"
import {Form, FormField, FormItem, FormLabel, FormMessage} from "../ui/form"
import {toast} from "sonner"
import {fetchStationByIdAsync} from "@/services/station.service"

export function AssignStaffModal({stationId}: {stationId: string}) {
    const queryClient = useQueryClient()
    const [open, setOpen] = useState<boolean>(false)
    const {data: staffs} = useQuery({
        queryKey: ["staffs", "unassigned"],
        queryFn: () => fetchAllUnassignedStaff(),
    })

    const {data: station} = useQuery({
        queryKey: ["stations", stationId],
        queryFn: () => fetchStationByIdAsync(stationId),
    })

    const {data: assignment} = useQuery({
        queryKey: ["assignments", "unassigned", stationId],
        queryFn: () => fetchAllAssignment(stationId),
    })

    const form = useForm<CreateAssignmentInfer>({
        resolver: zodResolver(CreateAssignmentSchema),
        defaultValues: {
            position: "",
            sideDuty: "",
        },
    })

    const {mutateAsync: addAssignMutateAsync} = useMutation({
        mutationKey: ["assignments", "add"],
        mutationFn: addAssignmentAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["assignments"]})
            form.reset()
            toast.success("Assignment added successfully", {
                description: "The assignment has been added.",
                id: "add-assignment-toast",
            })
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message)
        },
    })

    const {mutateAsync: assignStaffMutateAsync} = useMutation({
        mutationKey: ["staffs", "assign-staff"],
        mutationFn: assignStaffAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["stationAssignments", stationId],
            })

            await queryClient.invalidateQueries({
                queryKey: ["staffs", "unassigned"],
            })

            toast.success("Assigned to the station successfully", {
                description: "Assigned to the station has been added.",
                id: "add-station-assignment-toast",
            })
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message)
        },
    })

    const {mutateAsync: assignStaffToAssignmentMutateAsync} = useMutation({
        mutationKey: ["staffs", "assign-staff-to-assignment"],
        mutationFn: assignStaffToAssigmentAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["stationAssignments", stationId],
            })

            await queryClient.invalidateQueries({
                queryKey: ["staffs", "unassigned"],
            })

            toast.success("Assigned to the assignment successfully", {
                description: "Assigned to the assignment has been added.",
                id: "add-station-assignment-toast",
            })
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message)
        },
    })

    const [selectedAssignmentId, setselectedAssignmentId] = useState<
        string | undefined
    >()
    const [selectedStaffId, setSelectedStaffId] = useState<string | undefined>()
    const isDisable =
        selectedAssignmentId == undefined || selectedStaffId === undefined

    const onAddAssignmentSubmit = async (data: CreateAssignmentInfer) => {
        await addAssignMutateAsync({stationId, ...data})
    }

    const onAddStationAssignmentSubmitAsync = async () => {
        await Promise.all([
            assignStaffMutateAsync({staffId: selectedStaffId!, stationId}),
            assignStaffToAssignmentMutateAsync({
                assignmentId: selectedAssignmentId!,
                staffId: selectedStaffId!,
            }),
        ])
    }
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <div className="flex justify-between items-center pr-3 rounded-md bg-black text-white cursor-pointer">
                    <Button
                        size="icon"
                        variant="ghost"
                        className="cursor-pointer">
                        <PlusIcon size={16} />
                    </Button>
                    <span>Assign Staff</span>
                </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        Assign Staff - {station?.data.stationName}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <Label>Staff</Label>
                        <Select onValueChange={(v) => setSelectedStaffId(v)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select staff" />
                            </SelectTrigger>
                            <SelectContent>
                                {staffs?.data &&
                                    staffs.data.map((s) => (
                                        <SelectItem
                                            key={s.staffId}
                                            value={s.staffId}>
                                            {s.fullName}
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1">
                        <div className="flex flex-row">
                            <div>
                                <Label>Position</Label>
                                <Select
                                    onValueChange={(assignmentId) =>
                                        setselectedAssignmentId(assignmentId)
                                    }>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select position" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {assignment?.data &&
                                            assignment?.data.map((a) => (
                                                <SelectItem
                                                    key={a.assignmentId}
                                                    value={a.assignmentId}>
                                                    {a.position}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button size="icon">
                                <Trash size={16} />
                            </Button>
                        </div>

                        <Form {...form}>
                            <form
                                className="flex flex-row justify-around items-center my-4 "
                                onSubmit={form.handleSubmit(
                                    onAddAssignmentSubmit
                                )}>
                                <FormField
                                    control={form.control}
                                    name="position"
                                    render={({field}) => (
                                        <div>
                                            <FormLabel>Position</FormLabel>
                                            <FormItem>
                                                <Input
                                                    {...field}
                                                    placeholder="Enter position"
                                                />
                                            </FormItem>
                                            <FormMessage />
                                        </div>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="sideDuty"
                                    render={({field}) => (
                                        <div>
                                            <FormLabel>SideDuty</FormLabel>

                                            <FormItem>
                                                <Input
                                                    {...field}
                                                    placeholder="Enter side duty"
                                                />
                                            </FormItem>
                                            <FormMessage />
                                        </div>
                                    )}
                                />
                                <Button>
                                    <PlusIcon size={16} />
                                    Add
                                </Button>
                            </form>
                        </Form>
                    </div>

                    <div className="space-y-1">
                        <Label>Side Duty</Label>
                        <Input
                            value={
                                assignment?.data.find(
                                    (a: AssignmentProps) =>
                                        a.assignmentId === selectedAssignmentId
                                )?.sideDuty
                            }
                            disabled
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={isDisable}
                        onClick={onAddStationAssignmentSubmitAsync}>
                        Assign
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
