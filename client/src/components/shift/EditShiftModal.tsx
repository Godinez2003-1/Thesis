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
        onError: (error: any) => {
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
                breakStart: response.data.breakStart?.slice(0, 5) || "",
                breakEnd: response.data.breakEnd?.slice(0, 5) || "",
            })
        }
    }, [response, form])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg rounded-md p-0 overflow-hidden">
                {/* Header */}
                <div className="bg-accent p-4 text-white text-center rounded-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">
                            Edit Shift
                        </DialogTitle>
                        <p className="text-sm text-white/80 mt-1">
                            Update shift details below. Fill times carefully.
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
                                            placeholder="Enter shift name"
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
                                name={field.name as keyof EditShiftInfer}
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
                                onClick={() => onOpenChange(false)}>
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
