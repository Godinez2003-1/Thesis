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
import {CardFooter} from "@/components/ui/card"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {addStaffAsync} from "@/services/staff.service"
import {Status, Role} from "@/types/staff.type"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {CreateStaffSchema, type CreateStaffInfer} from "@/shemas/staff.schema"
import {useState} from "react"
import {toast} from "sonner"
import {Label} from "../ui/label"
import {Popover, PopoverContent, PopoverTrigger} from "../ui/popover"
import {fetchAllStationAsync} from "@/services/station.service"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "../ui/command"
import {cn} from "@/lib/utils"
import type {StationProps} from "@/types/station.type"
import {ChevronsUpDown, Check} from "lucide-react"

export function AddStaffModal() {
    const [selected, setSelected] = useState<string[]>([])
    const [open, setOpen] = useState(false)
    const queryClient = useQueryClient()

    const {data: stations} = useQuery({
        queryKey: ["stations"],
        queryFn: () => fetchAllStationAsync(),
    })

    const toggle = (value: string) => {
        setSelected((prev) =>
            prev.includes(value)
                ? prev.filter((v) => v !== value)
                : [...prev, value]
        )
    }

    const form = useForm<CreateStaffInfer>({
        resolver: zodResolver(CreateStaffSchema),
        defaultValues: {
            firstName: "",
            middleName: "",
            lastName: "",
            email: "",
            status: 0,
            role: 0,
        },
    })

    const {mutateAsync, isPending} = useMutation({
        mutationFn: addStaffAsync,
        onSuccess: async () => {
            queryClient.invalidateQueries({queryKey: ["staffs"]})
            form.reset()
            setOpen(false)
            toast.success("Staff added successfully", {
                description: "The staff has been updated successfully",
            })
        },
        onError: async (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong"
            toast.error(message)
        },
    })

    const onSubmit = async (data: CreateStaffInfer) => {
        await mutateAsync({...data, stationIds: selected})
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
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent text-background hover:bg-accent/70">
                    Add Staff
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Create New Staff</DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="grid grid-cols-2 gap-4 z-10">
                        {textFields.map((field) => (
                            <FormField
                                key={field.name}
                                control={form.control}
                                name={field.name}
                                render={({field: f}) => (
                                    <FormItem>
                                        <FormLabel>{field.label}</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...f}
                                                placeholder={
                                                    "Enter your " +
                                                    field.label.toLocaleLowerCase()
                                                }
                                            />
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
                                                    (station: StationProps) => (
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
                                                                        ? "opacity-100"
                                                                        : "opacity-0"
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
                                            className="border rounded p-1.5 w-full"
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
                                            className="border rounded p-1.5 w-full"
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
                                disabled={isPending}>
                                {isPending ? "Saving..." : "Submit"}
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
