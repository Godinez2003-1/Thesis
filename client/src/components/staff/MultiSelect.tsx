import * as React from "react"
import {Check, ChevronsUpDown} from "lucide-react"

import {Button} from "@/components/ui/button"
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from "@/components/ui/command"
import {cn} from "@/lib/utils"
import {Label} from "../ui/label"
import {useQuery} from "@tanstack/react-query"
import {fetchAllStationAsync} from "@/services/station.service"
import type {StationProps} from "@/types/station.type"

const STATIONS = [
    {id: 1, value: "station-1", label: "Station Alpha"},
    {id: 2, value: "station-2", label: "Station Bravo"},
    {id: 3, value: "station-3", label: "Station Charlie"},
    {id: 4, value: "station-4", label: "Station Alpha1"},
    {id: 5, value: "station-5", label: "Station Bravo1"},
    {id: 6, value: "station-6", label: "Station Charlie1"},
]

export default function MultiSelect() {
    const [selected, setSelected] = React.useState<string[]>([])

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

    return (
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
                        <CommandEmpty>No station found.</CommandEmpty>

                        <CommandGroup>
                            {stations?.data &&
                                stations?.data.map((station: StationProps) => (
                                    <CommandItem
                                        key={station.stationId}
                                        onSelect={() =>
                                            toggle(station.stationId)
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
                                        {station.stationName}
                                    </CommandItem>
                                ))}
                        </CommandGroup>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    )
}
