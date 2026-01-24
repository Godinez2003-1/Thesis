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
        console.log(data)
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
                <Button>Add Shift</Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Create New Shift</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4">
                        <FormField
                            control={form.control}
                            name="shiftName"
                            render={({field}) => (
                                <FormItem>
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

                        {timeFields.map((field) => (
                            <FormField
                                key={field.name}
                                control={form.control}
                                name={field.name}
                                render={({field: f}) => (
                                    <FormItem>
                                        <FormLabel>{field.label}</FormLabel>
                                        <FormControl>
                                            <Input type="time" {...f} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ))}

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Save Shift</Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
