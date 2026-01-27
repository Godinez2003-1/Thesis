import {useState, useEffect} from "react"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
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
import {toast} from "sonner"
import {Label} from "../ui/label"
import {Popover, PopoverContent, PopoverTrigger} from "../ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "../ui/command"
import {ChevronsUpDown, Check} from "lucide-react"

import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"

import {addStaffAsync} from "@/services/staff.service"
import {fetchAllStationAsync} from "@/services/station.service"
import {Status, Role} from "@/types/staff.type"
import {CreateStaffSchema, type CreateStaffInfer} from "@/shemas/staff.schema"
import {cn} from "@/lib/utils"
import type {StationProps} from "@/types/station.type"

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
            setSelected([])
            setOpen(false)
            toast.success("Staff added successfully", {
                description: "The staff has been added successfully",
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

    const selectedRole = form.watch("role")
    const shouldShowStations = selectedRole === Role.Staff

    useEffect(() => {
        if (!open) {
            form.reset()
            setSelected([])
        }
    }, [open])

    useEffect(() => {
        if (!shouldShowStations) {
            setSelected([])
        }
    }, [shouldShowStations])

    const onSubmit = async (data: CreateStaffInfer) => {
        if (shouldShowStations && selected.length === 0) {
            toast.error("Please select at least one station for staff", {
                id: "no-station",
            })
            return
        }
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
        .map((key) => ({label: key, value: Status[key as keyof typeof Status]}))

    const roleOptions = Object.keys(Role)
        .filter((k) => isNaN(Number(k)))
        .map((key) => ({label: key, value: Role[key as keyof typeof Role]}))

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent text-background hover:bg-accent/80">
                    Add Staff
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Create New Staff</DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        Fill out the details below to add a new staff member.
                        Select stations only if the role is "Staff".
                    </p>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                                placeholder={`Enter ${field.label.toLowerCase()}`}
                                                className="transition border focus:ring-2 focus:ring-accent"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ))}

                        {/* Stations */}
                        {shouldShowStations && (
                            <FormItem className="col-span-1 sm:col-span-2">
                                <Label className="mb-2">Stations</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            className="w-full justify-between p-3 border rounded focus:ring-2 focus:ring-accent">
                                            {selected.length > 0
                                                ? selected
                                                      .map(
                                                          (id) =>
                                                              stations?.data.find(
                                                                  (s) =>
                                                                      s.stationId ===
                                                                      id
                                                              )?.stationName
                                                      )
                                                      .join(", ")
                                                : "Select stations"}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>

                                    <PopoverContent className="w-full p-0">
                                        <Command>
                                            <CommandInput
                                                placeholder="Search stations..."
                                                className="text-gray-800 placeholder:text-gray-400"
                                            />
                                            <CommandEmpty className="text-gray-800">
                                                No station found.
                                            </CommandEmpty>
                                            <CommandGroup>
                                                {stations?.data?.map(
                                                    (station: StationProps) => (
                                                        <CommandItem
                                                            key={
                                                                station.stationId
                                                            }
                                                            onSelect={() =>
                                                                toggle(
                                                                    station.stationId
                                                                )
                                                            }
                                                            className="group flex items-center justify-between px-3 py-2 rounded hover:bg-accent/10 cursor-pointer transition-colors">
                                                            <div className="text-gray-800 group-hover:text-white flex items-center">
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
                                                            </div>
                                                            {selected.includes(
                                                                station.stationId
                                                            )}
                                                        </CommandItem>
                                                    )
                                                )}
                                            </CommandGroup>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </FormItem>
                        )}

                        {/* Status Dropdown */}
                        <FormField
                            control={form.control}
                            name="status"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="w-full justify-between p-3 border rounded focus:ring-2 focus:ring-accent">
                                                {statusOptions.find(
                                                    (opt) =>
                                                        opt.value ===
                                                        field.value
                                                )?.label || "Select status"}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput
                                                    placeholder="Search status..."
                                                    className="text-gray-800 placeholder:text-gray-400"
                                                />
                                                <CommandEmpty className="text-gray-800">
                                                    No status found.
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {statusOptions.map(
                                                        (opt) => (
                                                            <CommandItem
                                                                key={opt.value}
                                                                onSelect={() =>
                                                                    field.onChange(
                                                                        opt.value
                                                                    )
                                                                }
                                                                className="group px-3 py-2 rounded hover:bg-accent/10 cursor-pointer transition-colors flex items-center justify-between">
                                                                <div className="text-gray-800 group-hover:text-white">
                                                                    {opt.label}
                                                                </div>
                                                                {field.value ===
                                                                    opt.value && (
                                                                    <Check className="h-4 w-4" />
                                                                )}
                                                            </CommandItem>
                                                        )
                                                    )}
                                                </CommandGroup>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Role Dropdown */}
                        <FormField
                            control={form.control}
                            name="role"
                            render={({field}) => (
                                <FormItem>
                                    <FormLabel>Role</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="w-full justify-between p-3 border rounded focus:ring-2 focus:ring-accent">
                                                {roleOptions.find(
                                                    (opt) =>
                                                        opt.value ===
                                                        field.value
                                                )?.label || "Select role"}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-full p-0">
                                            <Command>
                                                <CommandInput
                                                    placeholder="Search role..."
                                                    className="text-gray-800 placeholder:text-gray-400"
                                                />
                                                <CommandEmpty className="text-gray-800">
                                                    No role found.
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {roleOptions.map((opt) => (
                                                        <CommandItem
                                                            key={opt.value}
                                                            onSelect={() =>
                                                                field.onChange(
                                                                    opt.value
                                                                )
                                                            }
                                                            className="group px-3 py-2 rounded hover:bg-accent/10 cursor-pointer transition-colors flex items-center justify-between">
                                                            <div className="text-gray-800 group-hover:text-white">
                                                                {opt.label}
                                                            </div>
                                                            {field.value ===
                                                                opt.value && (
                                                                <Check className="h-4 w-4" />
                                                            )}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <CardFooter className="col-span-1 sm:col-span-2 px-0">
                            <Button
                                type="submit"
                                className="w-full bg-accent hover:bg-accent/80 text-background"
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
