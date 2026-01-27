import {useForm, useFieldArray} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {useEffect, useState} from "react"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {PlusIcon, Trash2, Briefcase} from "lucide-react"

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
import {ScrollArea} from "../ui/scroll-area"
import {Separator} from "../ui/separator"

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
    const [isAdding, setIsAdding] = useState(false)

    const form = useForm<EditStationInfer>({
        resolver: zodResolver(EditStationSchema),
        defaultValues: {
            stationName: "",
            assignments: [],
        },
    })

    const {fields, append, remove} = useFieldArray({
        control: form.control,
        name: "assignments",
    })

    const [positionInput, setPositionInput] = useState("")
    const [sideDutyInput, setSideDutyInput] = useState("")

    const {data: station} = useQuery({
        queryKey: ["station", stationId],
        queryFn: () => fetchStationByIdAsync(stationId),
        enabled: open,
    })

    const {data: assignments} = useQuery({
        queryKey: ["station", stationId, "assignments"],
        queryFn: () => fetchAllAssignmentByStationId(stationId),
        enabled: open,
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
            await queryClient.invalidateQueries({
                queryKey: ["stationAssignments", stationId],
            })
            toast.success("Station updated successfully")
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

    const handleAddAssignment = () => {
        if (!positionInput || !sideDutyInput) return

        append({
            position: positionInput,
            sideDuty: sideDutyInput,
        })

        setPositionInput("")
        setSideDutyInput("")
        setIsAdding(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Station</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4">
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

                        <Separator />

                        {/* Assignments */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium">
                                    Station Positions
                                </h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsAdding(!isAdding)}
                                    className="gap-1 border-accent/30 text-accent hover:bg-accent/10">
                                    <PlusIcon size={14} />
                                    {isAdding ? "Cancel" : "Add Position"}
                                </Button>
                            </div>

                            {isAdding && (
                                <div className="p-4 rounded-lg border border-accent/20 bg-accent/5 space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <Input
                                            placeholder="Position"
                                            value={positionInput}
                                            onChange={(e) =>
                                                setPositionInput(e.target.value)
                                            }
                                        />
                                        <Input
                                            placeholder="Side duty"
                                            value={sideDutyInput}
                                            onChange={(e) =>
                                                setSideDutyInput(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setIsAdding(false)}>
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleAddAssignment}
                                            disabled={
                                                !positionInput || !sideDutyInput
                                            }
                                            className="bg-accent text-background hover:bg-accent/90">
                                            Add
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {fields.length ? (
                                <ScrollArea className="h-[200px] rounded-md border border-accent/20">
                                    <div className="p-2 space-y-2">
                                        {fields.map((field, index) => (
                                            <div
                                                key={field.id}
                                                className="
                                                    flex items-center justify-between
                                                    p-3 rounded-lg border border-accent/20
                                                    hover:bg-accent/5 transition
                                                ">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-md bg-accent/15 flex items-center justify-center">
                                                        <Briefcase className="h-4 w-4 text-accent" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium">
                                                            {field.position}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Side duty:{" "}
                                                            {field.sideDuty}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        remove(index)
                                                    }>
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            ) : (
                                <div className="py-8 border border-accent/20 rounded-lg bg-accent/5 text-center">
                                    <Briefcase className="h-10 w-10 mx-auto mb-2 text-accent/40" />
                                    <p className="text-sm text-muted-foreground">
                                        No positions added yet
                                    </p>
                                </div>
                            )}
                        </div>

                        <Separator />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isPending}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isPending}
                                className="bg-accent text-background hover:bg-accent/90">
                                Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
