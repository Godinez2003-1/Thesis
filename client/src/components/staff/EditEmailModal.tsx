import {Button} from "@/components/ui/button"
import {CardFooter} from "@/components/ui/card"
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
import {
    EditStaffEmailByIdAsync,
    fetchStaffByIdAsync,
} from "@/services/staff.service"
import {
    EditStaffEmailSchema,
    type EditStaffEmailInfer,
} from "@/shemas/staff.schema"
import {zodResolver} from "@hookform/resolvers/zod"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {useEffect} from "react"
import {useForm} from "react-hook-form"
import {toast} from "sonner"

type EditStaffModalProps = {
    staffId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function EditEmailModal({
    staffId,
    open,
    onOpenChange,
}: EditStaffModalProps) {
    const queryClient = useQueryClient()

    const {data: response, isPending} = useQuery({
        queryKey: ["staffs", staffId],
        queryFn: () => fetchStaffByIdAsync(staffId),
        enabled: open,
    })

    const form = useForm<EditStaffEmailInfer>({
        resolver: zodResolver(EditStaffEmailSchema),
        defaultValues: {
            email: "",
        },
    })

    const {mutateAsync, isPending: saving} = useMutation({
        mutationFn: EditStaffEmailByIdAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
            queryClient.invalidateQueries({
                queryKey: ["stations", "assigned", staffId],
            })
            queryClient.invalidateQueries({queryKey: ["staff", staffId]})
            toast.success("Staff updated successfully", {
                description: "The staff has been updated",
                id: "update-staff",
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
    // Initialize form values and selected stations on load
    useEffect(() => {
        if (response?.data) {
            form.reset({
                email: response.data.email,
            })
        }
    }, [response, form])

    const onSubmit = async (data: EditStaffEmailInfer) => {
        // Only send stations if role is Staff
        const payload = {
            staffId,
            ...data,
        }
        await mutateAsync(payload)
    }

    const textFields = [{name: "email", label: "Email"}] as const

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Email</DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        Update email below.
                    </p>
                </DialogHeader>

                {isPending ? (
                    <p>Loading...</p>
                ) : (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            {textFields.map((field) => (
                                <FormField
                                    key={field.name}
                                    control={form.control}
                                    name={field.name}
                                    render={({field: f}) => (
                                        <FormItem className="my-4">
                                            <FormLabel>{field.label}</FormLabel>
                                            <FormControl>
                                                <Input {...f} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            ))}

                            <CardFooter className="col-span-2 px-0">
                                <Button
                                    type="submit"
                                    className="w-full bg-accent hover:bg-accent/80 text-background cursor-pointer"
                                    disabled={saving}>
                                    {saving ? "Saving..." : "Save Changes"}
                                </Button>
                            </CardFooter>
                        </form>
                    </Form>
                )}
            </DialogContent>
        </Dialog>
    )
}
