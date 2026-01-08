import {useState} from "react"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {Label} from "@/components/ui/label"
import {Plus, Pencil, Trash2, Info, User} from "lucide-react"

/* ========================
   TYPES
======================== */
interface Role {
    name: string
    sideDuty: string
}

interface Station {
    id: number
    name: string
    roles: Role[]
    status: "ACTIVE" | "INACTIVE"
}

interface StaffAssignment {
    id: number
    staffName: string
    stationId: number
    role: string
    sideDuty: string
    status: "ACTIVE" | "INACTIVE"
}

/* ========================
   MAIN COMPONENT
======================== */
export default function StationManagement() {
    /* Station Data */
    const [stations, setStations] = useState<Station[]>([
        {
            id: 1,
            name: "Counter",
            status: "ACTIVE",
            roles: [{name: "Cashier", sideDuty: "Front"}],
        },
        {
            id: 2,
            name: "Dispatch",
            status: "ACTIVE",
            roles: [{name: "Dispatcher", sideDuty: "Back"}],
        },
    ])

    /* Staff Assignments */
    const [assignments, setAssignments] = useState<StaffAssignment[]>([
        {
            id: 1,
            staffName: "John Doe",
            stationId: 1,
            role: "Cashier",
            sideDuty: "Front",
            status: "ACTIVE",
        },
    ])

    /* Dialog States */
    const [openStationDialog, setOpenStationDialog] = useState(false)
    const [editingStation, setEditingStation] = useState<Station | null>(null)

    const [openRoleDialog, setOpenRoleDialog] = useState(false)
    const [currentStation, setCurrentStation] = useState<Station | null>(null)
    const [roleForm, setRoleForm] = useState({name: "", sideDuty: ""})

    const [openAssignDialog, setOpenAssignDialog] = useState(false)
    const [assignForm, setAssignForm] = useState({
        staffName: "",
        role: "",
        sideDuty: "",
        stationId: 0,
        status: "ACTIVE",
    })

    /* ========================
     STATION CRUD
  ========================= */
    const handleOpenStationDialog = (station?: Station) => {
        setEditingStation(station || null)
        setOpenStationDialog(true)
    }

    const handleSaveStation = () => {
        if (editingStation) {
            setStations(
                stations.map((s) =>
                    s.id === editingStation.id ? editingStation : s
                )
            )
        } else {
            const newStation: Station = {
                id: Date.now(),
                name: "",
                status: "ACTIVE",
                roles: [],
            }
            setStations([...stations, newStation])
        }
        setOpenStationDialog(false)
    }

    const handleDeleteStation = (id: number) => {
        if (confirm("Delete station?")) {
            setStations(stations.filter((s) => s.id !== id))
            setAssignments(assignments.filter((a) => a.stationId !== id))
        }
    }

    /* ========================
     ROLE CRUD
  ========================= */
    const handleOpenRoleDialog = (station: Station, role?: Role) => {
        setCurrentStation(station)
        setRoleForm(role || {name: "", sideDuty: ""})
        setOpenRoleDialog(true)
    }

    const handleSaveRole = () => {
        if (!currentStation) return
        const updatedRoles = currentStation.roles.some(
            (r) => r.name === roleForm.name
        )
            ? currentStation.roles.map((r) =>
                  r.name === roleForm.name ? roleForm : r
              )
            : [...currentStation.roles, roleForm]
        setStations(
            stations.map((s) =>
                s.id === currentStation.id ? {...s, roles: updatedRoles} : s
            )
        )
        setOpenRoleDialog(false)
    }

    const handleDeleteRole = (stationId: number, roleName: string) => {
        const station = stations.find((s) => s.id === stationId)
        if (!station) return
        const updatedRoles = station.roles.filter((r) => r.name !== roleName)
        setStations(
            stations.map((s) =>
                s.id === stationId ? {...s, roles: updatedRoles} : s
            )
        )
    }

    /* ========================
     STAFF ASSIGNMENT
  ========================= */
    const handleOpenAssignDialog = (station: Station) => {
        setAssignForm({
            staffName: "",
            role: "",
            sideDuty: "",
            stationId: station.id,
            status: "ACTIVE",
        })
        setCurrentStation(station)
        setOpenAssignDialog(true)
    }

    const handleSaveAssignment = () => {
        // setAssignments([...assignments, {...assignForm, id: Date.now()}])
        setOpenAssignDialog(false)
    }

    const handleDeleteAssignment = (id: number) => {
        setAssignments(assignments.filter((a) => a.id !== id))
    }

    return (
        <div className="p-6 space-y-6 w-full">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Station Management</h1>
                <Button onClick={() => handleOpenStationDialog()}>
                    {" "}
                    <Plus size={16} className="mr-1" /> Add Station{" "}
                </Button>
            </div>

            {/* STATION TABLE */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Station</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {stations.map((station) => (
                        <TableRow key={station.id}>
                            <TableCell>{station.name}</TableCell>
                            <TableCell>{station.status}</TableCell>
                            <TableCell className="text-right space-x-2">
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() =>
                                        handleOpenRoleDialog(station)
                                    }>
                                    <User />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() =>
                                        handleOpenAssignDialog(station)
                                    }>
                                    Assign Staff
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() =>
                                        handleOpenStationDialog(station)
                                    }>
                                    <Pencil size={16} />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() =>
                                        handleDeleteStation(station.id)
                                    }>
                                    <Trash2 size={16} />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* ======================== ROLE DIALOG ======================== */}
            <Dialog open={openRoleDialog} onOpenChange={setOpenRoleDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Manage Roles – {currentStation?.name}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <Label>Role Name</Label>
                            <Input
                                value={roleForm.name}
                                onChange={(e) =>
                                    setRoleForm({
                                        ...roleForm,
                                        name: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Side Duty</Label>
                            <Input
                                value={roleForm.sideDuty}
                                onChange={(e) =>
                                    setRoleForm({
                                        ...roleForm,
                                        sideDuty: e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div className="space-y-2">
                            {currentStation?.roles.map((r) => (
                                <div
                                    key={r.name}
                                    className="flex justify-between items-center">
                                    <span>
                                        {r.name} – {r.sideDuty}
                                    </span>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            handleDeleteRole(
                                                currentStation.id,
                                                r.name
                                            )
                                        }>
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter className="flex justify-end space-x-2">
                        <Button
                            variant="outline"
                            onClick={() => setOpenRoleDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveRole}
                            disabled={!roleForm.name || !roleForm.sideDuty}>
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ======================== ASSIGN STAFF DIALOG ======================== */}
            <Dialog open={openAssignDialog} onOpenChange={setOpenAssignDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Assign Staff – {currentStation?.name}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <Label>Staff Name</Label>
                            <Input
                                value={assignForm.staffName}
                                onChange={(e) =>
                                    setAssignForm({
                                        ...assignForm,
                                        staffName: e.target.value,
                                    })
                                }
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Role</Label>
                            <Select
                                value={assignForm.role}
                                onValueChange={(v) => {
                                    const role = currentStation?.roles.find(
                                        (r) => r.name === v
                                    )
                                    setAssignForm({
                                        ...assignForm,
                                        role: v,
                                        sideDuty: role?.sideDuty || "",
                                    })
                                }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Role" />
                                </SelectTrigger>
                                <SelectContent>
                                    {currentStation?.roles.map((r) => (
                                        <SelectItem key={r.name} value={r.name}>
                                            {r.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label>Side Duty</Label>
                            <Input value={assignForm.sideDuty} disabled />
                        </div>
                    </div>

                    <DialogFooter className="flex justify-end space-x-2">
                        <Button
                            variant="outline"
                            onClick={() => setOpenAssignDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveAssignment}
                            disabled={
                                !assignForm.staffName || !assignForm.role
                            }>
                            Assign
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ======================== STAFF TABLE ======================== */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Staff</TableHead>
                        <TableHead>Station</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Side Duty</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {assignments.map((a) => {
                        const station = stations.find(
                            (s) => s.id === a.stationId
                        )
                        return (
                            <TableRow key={a.id}>
                                <TableCell>{a.staffName}</TableCell>
                                <TableCell>{station?.name}</TableCell>
                                <TableCell>{a.role}</TableCell>
                                <TableCell>{a.sideDuty}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        onClick={() =>
                                            handleDeleteAssignment(a.id)
                                        }>
                                        <Trash2 size={16} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
