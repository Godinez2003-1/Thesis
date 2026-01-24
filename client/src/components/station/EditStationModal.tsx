import {useForm, useFieldArray} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {useEffect, useState} from "react"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {PlusIcon, X} from "lucide-react"

import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../ui/dialog"
import {Button} from "../ui/button"
import {Input} from "../ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "../ui/form"

import {
    fetchStationByIdAsync,
    editStationByIdAsync,
} from "@/services/station.service"
import {fetchAllAssignmentByStationId} from "@/services/assignment.service"
import {toast} from "sonner"
import {EditStationSchema, type EditStationInfer} from "@/shemas/station.schema"

type Props = {
    stationId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export default function EditStationModal({
    stationId,
    open,
    onOpenChange,
}: Props) {
    const queryClient = useQueryClient()

    const form = useForm<EditStationInfer>({
        resolver: zodResolver(EditStationSchema),
        defaultValues: {
            stationName: "",
            assignments: [],
        },
    })

    const {fields, append, remove} = useFieldArray<
        EditStationInfer,
        "assignments"
    >({
        control: form.control,
        name: "assignments",
    })

    const [positionInput, setPositionInput] = useState("")
    const [sideDutyInput, setSideDutyInput] = useState("")

    const {data: station} = useQuery({
        queryKey: ["station", stationId],
        queryFn: () => fetchStationByIdAsync(stationId),
    })

    const {data: assignments} = useQuery({
        queryKey: ["station", stationId, "assignments"],
        queryFn: () => fetchAllAssignmentByStationId(stationId),
    })

    useEffect(() => {
        if (station?.data && assignments?.data) {
            form.reset({
                stationName: station.data.stationName,
                assignments: assignments.data.map((a) => ({
                    assignmentId: a.assignmentId,
                    position: a.position,
                    sideDuty: a.sideDuty,
                })),
            })
        }
    }, [station, assignments, form])

    const {mutateAsync, isPending} = useMutation({
        mutationFn: editStationByIdAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ["stations"]})
            ;(await queryClient.invalidateQueries({
                queryKey: ["stationAssignments", stationId],
            }),
                toast.success("Station updated successfully"))
            onOpenChange(false)
        },
        onError: (err: any) => {
            toast.error(err?.message ?? "Something went wrong")
        },
    })

    const onSubmit = async (data: EditStationInfer) => {
        await mutateAsync({
            stationId,
            ...data,
        })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Edit Station</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        {/* Station Name */}
                        <FormField
                            control={form.control}
                            name="stationName"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>Station Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Add Assignment */}
                        <div className="flex gap-2 items-end my-4">
                            <div>
                                <FormLabel>Position</FormLabel>
                                <Input
                                    value={positionInput}
                                    placeholder="Enter position"
                                    onChange={(e) =>
                                        setPositionInput(e.target.value)
                                    }
                                />
                            </div>

                            <div>
                                <FormLabel>Side Duty</FormLabel>
                                <Input
                                    value={sideDutyInput}
                                    placeholder="Enter side duty"
                                    onChange={(e) =>
                                        setSideDutyInput(e.target.value)
                                    }
                                />
                            </div>

                            <Button
                                type="button"
                                size="icon"
                                disabled={!positionInput || !sideDutyInput}
                                onClick={() => {
                                    append({
                                        position: positionInput,
                                        sideDuty: sideDutyInput,
                                    })
                                    setPositionInput("")
                                    setSideDutyInput("")
                                }}>
                                <PlusIcon size={16} />
                            </Button>
                        </div>

                        {/* Assignment List */}
                        {fields.length > 0 ? (
                            <div className="border rounded max-h-64 flex flex-col">
                                <div className="grid grid-cols-3 px-2 py-1 bg-gray-100 font-semibold text-sm sticky top-0">
                                    <span>Position</span>
                                    <span>Side Duty</span>
                                </div>

                                <ul className="overflow-y-auto">
                                    {fields.map((field, index) => (
                                        <li
                                            key={field.id}
                                            className="grid grid-cols-3 px-2 py-1 border-b items-center">
                                            <span>{field.position}</span>
                                            <span>{field.sideDuty}</span>
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="ghost"
                                                className="ml-auto"
                                                onClick={() => remove(index)}>
                                                <X />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 italic">
                                No positions added yet.
                            </p>
                        )}

                        <DialogFooter className="mt-6">
                            <Button type="submit" disabled={isPending}>
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
