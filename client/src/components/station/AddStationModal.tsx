import {useForm, useFieldArray} from "react-hook-form"
import {Button} from "../ui/button"
import {
    Dialog,
    DialogContent,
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
import {PlusIcon, X} from "lucide-react"
import {Input} from "../ui/input"
import {toast} from "sonner"

export default function AddStationModal() {
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)

    const form = useForm<CreateStationInfer>({
        resolver: zodResolver(CreateStationSchema),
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

    const {mutateAsync, isPending} = useMutation({
        mutationKey: ["stations", "add"],
        mutationFn: addStationAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["stations"]})
            form.reset()
            setPositionInput("")
            setSideDutyInput("")
            toast.success("Station added successfully", {
                description: "The station has been added.",
                id: "add-station-toast",
            })
            setOpen(false)
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message, {id: "add-station"})
        },
    })

    useEffect(() => {
        if (open) {
            form.reset()
            setPositionInput("")
            setSideDutyInput("")
        }
    }, [open, form])

    const onSubmit = async (data: CreateStationInfer) => {
        if (positionInput && sideDutyInput) {
            data.assignments.push({
                position: positionInput,
                sideDuty: sideDutyInput,
            })
        }
        await mutateAsync(data)
    }

    const onCancel = () => {
        form.reset()
        setPositionInput("")
        setSideDutyInput("")
        setOpen(false)
    }

    const isAddAssignmentDisabled = !positionInput || !sideDutyInput

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="icon">
                    <PlusIcon size={16} />
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Add Station</DialogTitle>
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
                                        <Input
                                            {...field}
                                            placeholder="Enter station name"
                                            className="mt-2"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-2 my-4">
                            <div className="flex flex-row gap-2 items-end">
                                <div className="space-y-4">
                                    <FormLabel>Position</FormLabel>
                                    <Input
                                        placeholder="Position"
                                        value={positionInput}
                                        onChange={(e) =>
                                            setPositionInput(e.target.value)
                                        }
                                    />
                                </div>
                                <div className="space-y-4">
                                    <FormLabel>Side Duty</FormLabel>
                                    <Input
                                        placeholder="Side duty"
                                        value={sideDutyInput}
                                        onChange={(e) =>
                                            setSideDutyInput(e.target.value)
                                        }
                                    />
                                </div>
                                <Button
                                    type="button"
                                    size="icon"
                                    disabled={isAddAssignmentDisabled}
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

                            {form.formState.errors.assignments && (
                                <p className="text-sm text-red-500">
                                    {form.formState.errors.assignments.message}
                                </p>
                            )}
                        </div>

                        {/* Render added assignments */}

                        <div className="mt-4">
                            <h3 className="text-gray-400 text-sm mb-2">
                                Positions:
                            </h3>

                            {fields.length > 0 ? (
                                <div className="border rounded flex flex-col max-h-64">
                                    <div className="grid grid-cols-3 gap-2 px-2 py-1 bg-gray-100 font-semibold text-sm sticky top-0 z-10">
                                        <span>Position</span>
                                        <span>Side Duty</span>
                                    </div>

                                    <ul className="overflow-y-auto">
                                        {fields.map((field, index) => (
                                            <li
                                                key={field.id}
                                                className="grid grid-cols-3 gap-2 px-2 py-1 items-center border-b last:border-b-0">
                                                <span>{field.position}</span>
                                                <span>{field.sideDuty}</span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="ml-auto"
                                                    onClick={() =>
                                                        remove(index)
                                                    }>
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
                        </div>

                        <DialogFooter className="mt-10">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}>
                                Cancel
                            </Button>
                            <Button disabled={isPending}>Add Station</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
