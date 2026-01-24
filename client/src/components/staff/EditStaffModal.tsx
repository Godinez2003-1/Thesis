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
    editStaffAsync,
    fetchStaffAssignedToStationAsync,
    fetchStaffByIdAsync,
} from "@/services/staff.service"
import {EditStaffSchema, type EditStaffInfer} from "@/shemas/staff.schema"
import {Role, Status} from "@/types/staff.type"
import {zodResolver} from "@hookform/resolvers/zod"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {useEffect, useState} from "react"
import {useForm} from "react-hook-form"
import {toast} from "sonner"
import {Popover, PopoverContent, PopoverTrigger} from "../ui/popover"
import {Label} from "../ui/label"
import {cn} from "@/lib/utils"
import type {StationProps} from "@/types/station.type"
import {fetchAllStationAsync} from "@/services/station.service"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "../ui/command"
import {Check, ChevronsUpDown} from "lucide-react"

type EditStaffModalProps = {
    staffId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function EditStaffModal({
    staffId,
    open,
    onOpenChange,
}: EditStaffModalProps) {
    const queryClient = useQueryClient()
    const [selected, setSelected] = useState<string[]>([])

    const {data: stations} = useQuery({
        queryKey: ["stations"],
        queryFn: () => fetchAllStationAsync(),
    })

    const {data: stationsAssigned} = useQuery({
        queryKey: ["stations", "assigned", staffId],
        queryFn: () => fetchStaffAssignedToStationAsync(staffId),
        enabled: open,
    })

    const {data: response, isPending} = useQuery({
        queryKey: ["staffs", staffId],
        queryFn: () => fetchStaffByIdAsync(staffId),
        enabled: open,
    })

    const form = useForm<EditStaffInfer>({
        resolver: zodResolver(EditStaffSchema),
        defaultValues: {
            firstName: "",
            middleName: "",
            lastName: "",
            email: "",
            status: 0,
            role: 0,
        },
    })

    const {mutateAsync, isPending: saving} = useMutation({
        mutationFn: editStaffAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
            queryClient.invalidateQueries({
                queryKey: ["stations", "assigned", staffId],
            })
            toast.success("Staff updated successfully", {
                description: "The staff has been updated",
                id: "update-shift",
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

    useEffect(() => {
        if (response?.data) {
            form.reset({
                firstName: response.data.firstName,
                middleName: response.data.middleName,
                lastName: response.data.lastName,
                email: response.data.email,
                status: response.data.status,
                role: response.data.role,
            })
        }

        if (stationsAssigned) {
            setSelected(stationsAssigned.data.map((s) => s.stationId))
        }
    }, [response, form])

    const toggle = (value: string) => {
        setSelected((prev) =>
            prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value]
        )
    }

    const onSubmit = async (data: EditStaffInfer) => {
        await mutateAsync({staffId, ...data, stationIds: selected})
    }

    const textFields = [
        {name: "firstName", label: "First Name"},
        {name: "middleName", label: "Middle Name"},
        {name: "lastName", label: "Last Name"},
        {name: "email", label: "Email"},
    ] as const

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
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Staff</DialogTitle>
                </DialogHeader>

                {isPending ? (
                    <p>Loading...</p>
                ) : (
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="grid grid-cols-2 gap-4">
                            {textFields.map((field) => (
                                <FormField
                                    key={field.name}
                                    control={form.control}
                                    name={field.name}
                                    render={({field: f}) => (
                                        <FormItem>
                                            <FormLabel>{field.label}</FormLabel>
                                            <FormControl>
                                                <Input {...f} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            ))}

                            <div>
                                <Label className="mb-2">Stations</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            className="w-full justify-between p-4.5">
                                            {selected.length > 0
                                                ? `${selected.length} selected`
                                                : "Select stations"}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>

                                    <PopoverContent className="w-full p-0 ">
                                        <Command>
                                            <CommandInput placeholder="Search station..." />
                                            <CommandEmpty>
                                                No station found.
                                            </CommandEmpty>

                                            <CommandGroup>
                                                {stations?.data &&
                                                    stations?.data.map(
                                                        (
                                                            station: StationProps
                                                        ) => (
                                                            <CommandItem
                                                                key={
                                                                    station.stationId
                                                                }
                                                                onSelect={() =>
                                                                    toggle(
                                                                        station.stationId
                                                                    )
                                                                }>
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        selected.includes(
                                                                            station.stationId
                                                                        )
                                                                            ? "opacity-100 border"
                                                                            : "opacity-0 border"
                                                                    )}
                                                                />
                                                                {
                                                                    station.stationName
                                                                }
                                                            </CommandItem>
                                                        )
                                                    )}
                                            </CommandGroup>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <FormField
                                control={form.control}
                                name="status"
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <FormControl>
                                            <select
                                                className="border rounded p-2 w-full"
                                                value={field.value}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }>
                                                {statusOptions.map((opt) => (
                                                    <option
                                                        key={opt.value}
                                                        value={opt.value}>
                                                        {opt.label}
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
                                    <FormItem>
                                        <FormLabel>Role</FormLabel>
                                        <FormControl>
                                            <select
                                                className="border rounded p-2 w-full"
                                                value={field.value}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        Number(e.target.value)
                                                    )
                                                }>
                                                {roleOptions.map((opt) => (
                                                    <option
                                                        key={opt.value}
                                                        value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <CardFooter className="col-span-2 px-0">
                                <Button
                                    type="submit"
                                    className="w-full"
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
