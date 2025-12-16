import {Button} from "@/components/ui/button"
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormDescription,
    FormMessage,
    Form,
} from "@/components/ui/form"
import {Input} from "@/components/ui/input"
import {createFileRoute, useNavigate} from "@tanstack/react-router"
import {CardFooter} from "@/components/ui/card"
import {useMutation, useQueryClient} from "@tanstack/react-query"
import {addStaffAsync} from "@/services/staff.service"
import {createStaffSchema, type createStaffInfer} from "@/shema/staff.schema"
import {Status, Role} from "@/types/staff.type"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {showErrorDialog, showSuccessDialog} from "@/utils/dialog.util"

export const Route = createFileRoute("/staffs/add")({
    component: RouteComponent,
})

function RouteComponent() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const form = useForm<createStaffInfer>({
        resolver: zodResolver(createStaffSchema),
        defaultValues: {
            firstName: "",
            middleName: "",
            lastName: "",
            email: "",
            status: 0,
            role: 0,
        },
    })

    const {mutateAsync} = useMutation({
        mutationFn: addStaffAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
            form.reset()
            await showSuccessDialog(
                "Added successfuly",
                "The staff has been added."
            )
            navigate({to: "/staffs"})
        },
        onError: async () => {
            await showErrorDialog("Failed to Add Staff", "Something went wrong")
        },
    })

    const onSubmit = async (data: createStaffInfer) => await mutateAsync(data)

    const textFields = [
        {name: "firstName", label: "First Name"},
        {name: "middleName", label: "Middle Name"},
        {name: "lastName", label: "Last Name"},
        {name: "email", label: "Email"},
    ]
    const statusOptions = Object.keys(Status)
        .filter((k) => isNaN(Number(k)))
        .map((key) => ({
            label: key,
            value: Status[key as keyof typeof Status],
        }))
    const roleOptions = Object.keys(Role)
        .filter((k) => isNaN(Number(k)))
        .map((key) => ({
            label: key,
            value: Role[key as keyof typeof Role],
        }))

    return (
        <div className="w-screen">
            <Form {...form}>
                <h1 className="text-center text-2xl font-bold mt-4 mb-10">
                    Add Staff
                </h1>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="flex flex-wrap gap-4 justify-center">
                    {textFields.map((field) => (
                        <FormField
                            key={field.name}
                            control={form.control}
                            name={field.name as any}
                            render={({field: f}) => (
                                <FormItem className="w-100">
                                    <FormLabel>{field.label}</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder={`Enter ${field.label.toLowerCase()}`}
                                            {...f}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    ))}

                    <FormField
                        control={form.control}
                        name="status"
                        render={({field}) => (
                            <FormItem className="w-100">
                                <FormLabel>Status</FormLabel>
                                <FormControl>
                                    <select
                                        {...field}
                                        className="border rounded p-2 w-full"
                                        value={field.value as number} // cast here
                                        onChange={(e) =>
                                            field.onChange(
                                                Number(e.target.value)
                                            )
                                        } // ensure number
                                    >
                                        {statusOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="role"
                        render={({field}) => (
                            <FormItem className="w-100">
                                <FormLabel>Role</FormLabel>
                                <FormControl>
                                    <select
                                        {...field}
                                        className="border rounded p-2 w-full"
                                        value={field.value as number}
                                        onChange={(e) =>
                                            field.onChange(
                                                Number(e.target.value)
                                            )
                                        }>
                                        {roleOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <CardFooter className="w-full">
                        <Button type="submit" className="w-full">
                            Submit
                        </Button>
                    </CardFooter>
                </form>
            </Form>
        </div>
    )
}
