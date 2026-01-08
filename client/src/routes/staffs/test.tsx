import MultiSelectDemo from "@/components/staff/MultiSelect"
import {createFileRoute} from "@tanstack/react-router"

export const Route = createFileRoute("/staffs/test")({
    component: RouteComponent,
})

function RouteComponent() {
    return <MultiSelectDemo />
}
