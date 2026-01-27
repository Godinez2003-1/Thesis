import {useForm, useFieldArray} from "react-hook-form"
import {Button} from "../ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "../ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "../ui/form"
import {zodResolver} from "@hookform/resolvers/zod"
import {
    CreateStationSchema,
    type CreateStationInfer,
} from "@/shemas/station.schema"
import {addStationAsync} from "@/services/station.service"
import {useEffect, useState} from "react"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {PlusIcon, Briefcase, Trash2} from "lucide-react"
import {Input} from "../ui/input"
import {toast} from "sonner"
import {ScrollArea} from "../ui/scroll-area"
import {Separator} from "../ui/separator"

export default function AddStationModal() {
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [isAdding, setIsAdding] = useState(false)

    const form = useForm<CreateStationInfer>({
        resolver: zodResolver(CreateStationSchema),
        defaultValues: {
            stationName: "",
            assignments: [],
        },
        mode: "onChange",
    })

    const {fields, append, remove} = useFieldArray({
        control: form.control,
        name: "assignments",
    })

    const [positionInput, setPositionInput] = useState("")
    const [sideDutyInput, setSideDutyInput] = useState("")

    const {mutateAsync, isPending} = useMutation({
        mutationKey: ["stations", "add"],
        mutationFn: addStationAsync,
        onSuccess: async () => {
            await queryClient.invalidateQueries({queryKey: ["stations"]})
            form.reset()
            setPositionInput("")
            setSideDutyInput("")
            toast.success("Station created successfully", {
                description: "The new station has been added to the system.",
            })
            setOpen(false)
        },
        onError: (error: any) => {
            toast.error("Creation failed", {
                description:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Something went wrong",
            })
        },
    })

    useEffect(() => {
        if (open) {
            form.reset()
            setPositionInput("")
            setSideDutyInput("")
            setIsAdding(false)
        }
    }, [open, form])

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

    const handleRemoveAssignment = (index: number) => {
        remove(index)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-accent text-background hover:bg-accent/90">
                    <PlusIcon size={16} />
                    Add Station
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create New Station</DialogTitle>
                    <DialogDescription>
                        Add a new station and its assigned positions.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit((data) =>
                            mutateAsync(data)
                        )}
                        className="space-y-4">
                        {/* Station Name */}
                        <FormField
                            control={form.control}
                            name="stationName"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>Station Name</FormLabel>
                                    <FormControl>
                                        <Input
                                            {...field}
                                            placeholder="e.g. Counter"
                                            autoComplete="off"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Separator />

                        {/* Positions */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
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
                                                        handleRemoveAssignment(
                                                            index
                                                        )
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
                                onClick={() => setOpen(false)}
                                disabled={isPending}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isPending || !form.formState.isValid}
                                className="bg-accent text-background hover:bg-accent/90">
                                Create Station
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
