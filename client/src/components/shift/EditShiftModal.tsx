import {Button} from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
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
import {editShiftAsync, fetchShiftByIdAsync} from "@/services/shift.service"
import {EditShiftSchema, type EditShiftInfer} from "@/shemas/shift.schema"
import {zodResolver} from "@hookform/resolvers/zod"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {useForm} from "react-hook-form"
import {useEffect} from "react"
import type {ShiftProps} from "@/types/shift.type"
import {toast} from "sonner"

type EditShiftProps = {
    shiftId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function EditShiftModal({shiftId, open, onOpenChange}: EditShiftProps) {
    const queryClient = useQueryClient()
    const {data: response} = useQuery({
        queryKey: ["shifts", shiftId],
        queryFn: () => fetchShiftByIdAsync(shiftId),
        enabled: open,
    })
    const form = useForm<EditShiftInfer>({
        resolver: zodResolver(EditShiftSchema),
        defaultValues: {
            shiftName: "",
            timeIn: "",
            timeOut: "",
            breakStart: "",
            breakEnd: "",
        },
    })

    const {mutateAsync} = useMutation({
        mutationFn: editShiftAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["shifts"]})
            form.reset()
            toast.success("Shift updated successfully", {
                description: "The shift has been updated.",
            })
            onOpenChange(false)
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
    ]

    const onSubmit = async (data: EditShiftInfer) => {
        const payload: ShiftProps = {
            shiftId: response?.data.shiftId!,
            createdAt: response?.data.createdAt!,
            ...data,
        }
        await mutateAsync(payload)
    }

    useEffect(() => {
        if (response?.data) {
            form.reset({
                shiftName: response.data.shiftName,
                timeIn: response.data.timeIn.slice(0, 5),
                timeOut: response.data.timeOut.slice(0, 5),
                breakStart: response.data.breakStart.slice(0, 5),
                breakEnd: response.data.breakEnd.slice(0, 5),
            })
        }
    }, [response, form])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Shift</DialogTitle>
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
                                            placeholder="Enter shift name"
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
                                name={field.name as keyof EditShiftInfer}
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
                                variant="outline"
                                onClick={() => onOpenChange(false)}>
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
