import {Button} from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {addShiftAsync} from "@/services/shift.service"
import {CreateShiftSchema, type CreateShiftInfer} from "@/shemas/shift.schema"
import {zodResolver} from "@hookform/resolvers/zod"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {useForm} from "react-hook-form"
import {useState} from "react"
import {toast} from "sonner"

export function AddShiftModal() {
    const [open, setOpen] = useState(false)
    const queryClient = useQueryClient()

    const form = useForm<CreateShiftInfer>({
        resolver: zodResolver(CreateShiftSchema),
        defaultValues: {
            shiftName: "",
            timeIn: "",
            timeOut: "",
            breakStart: "",
            breakEnd: "",
        },
    })

    const {mutateAsync} = useMutation({
        mutationFn: addShiftAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["shifts"]})
            form.reset()
            toast.success("Shift added successfully", {
                description: "The shift has been added.",
            })
            setOpen(false)
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message)
        },
    })

    const timeFields = [
        {name: "timeIn", label: "Time In"},
        {name: "timeOut", label: "Time Out"},
        {name: "breakStart", label: "Break Start"},
        {name: "breakEnd", label: "Break End"},
    ] as const

    const onSubmit = async (data: CreateShiftInfer) => {
        await mutateAsync({
            ...data,
            timeIn: `${data.timeIn}:00`,
            timeOut: `${data.timeOut}:00`,
            breakStart: `${data.breakStart}:00`,
            breakEnd: `${data.breakEnd}:00`,
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent text-white hover:bg-accent/80">
                    Add Shift
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg rounded-md p-0 overflow-hidden">
                {/* Header */}
                <div className="bg-accent p-4 text-white text-center rounded-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">
                            Create New Shift
                        </DialogTitle>
                        <p className="text-sm text-white/80 mt-1">
                            Fill in the shift details below. Set times
                            carefully.
                        </p>
                    </DialogHeader>
                </div>

                {/* Form */}
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800">
                        {/* Shift Name */}
                        <FormField
                            control={form.control}
                            name="shiftName"
                            render={({field}) => (
                                <FormItem className="bg-white dark:bg-gray-900 p-3 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
                                    <FormLabel>Shift Name</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Day Shift"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Time Fields */}
                        {timeFields.map((field) => (
                            <FormField
                                key={field.name}
                                control={form.control}
                                name={field.name}
                                render={({field: f}) => (
                                    <FormItem className="bg-white dark:bg-gray-900 p-3 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
                                        <FormLabel>{field.label}</FormLabel>
                                        <FormControl>
                                            <Input type="time" {...f} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ))}

                        {/* Buttons */}
                        <div className="flex justify-end gap-2 mt-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="border-accent text-accent hover:bg-accent/10 px-3 py-1"
                                onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="bg-accent text-white hover:bg-accent/80 px-3 py-1">
                                Save Shift
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
