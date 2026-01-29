import React, {useEffect, useState} from "react"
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
import {Button} from "@/components/ui/button"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {toast} from "sonner"
import {
    ChangePasswordSchema,
    type ChangePasswordInfer,
} from "@/shemas/authentication.schema"
import {Eye, EyeOff} from "lucide-react"
import {changePasswordAsync} from "@/services/authentication.service"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    staffId: string
}

export function ChangePasswordModal({open, onOpenChange, staffId}: Props) {
    const form = useForm<ChangePasswordInfer>({
        resolver: zodResolver(ChangePasswordSchema),
    })

    // State to toggle show/hide for each password field
    const [showCurrent, setShowCurrent] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)

    const onSubmit = async (data: ChangePasswordInfer) => {
        // TODO: Call API to update password
        try {
            const {confirmPassword, ...rest} = {...data, staffId}
            await changePasswordAsync(rest)

            toast.success("Password changed successfully")
            form.reset()
            onOpenChange(false)
        } catch (error: any) {
            console.log(error)
            toast.error("Failed to change password", {
                description:
                    error?.response?.data?.message ||
                    error?.message ||
                    "Something went wrong",
            })
        }
    }

    useEffect(() => {
        form.reset()
        setShowCurrent(false)
        setShowNew(false)
        setShowConfirm(false)
    }, [open])

    // Helper to render password fields with toggle
    const PasswordField = ({
        name,
        label,
        show,
        setShow,
    }: {
        name: keyof ChangePasswordInfer
        label: string
        show: boolean
        setShow: React.Dispatch<React.SetStateAction<boolean>>
    }) => (
        <FormField
            control={form.control}
            name={name}
            render={({field}) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl className="relative">
                        <div>
                            <Input
                                {...field}
                                type={show ? "text" : "password"}
                                placeholder={label}
                            />
                            <button
                                type="button"
                                onClick={() => setShow(!show)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {show ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    )

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        <h2>Change Password</h2>
                        <p className="text-sm text-muted-foreground font-normal">
                            Update your password. Make sure your new password is
                            strong and secure.
                        </p>
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4">
                        <PasswordField
                            name="currentPassword"
                            label="Current Password"
                            show={showCurrent}
                            setShow={setShowCurrent}
                        />
                        <PasswordField
                            name="newPassword"
                            label="New Password"
                            show={showNew}
                            setShow={setShowNew}
                        />
                        <PasswordField
                            name="confirmPassword"
                            label="Confirm Password"
                            show={showConfirm}
                            setShow={setShowConfirm}
                        />

                        <Button
                            type="submit"
                            className="w-full bg-accent hover:bg-accent/80 text-background">
                            Change Password
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
