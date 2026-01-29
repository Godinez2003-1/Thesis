import {useState} from "react"
import {Eye, EyeOff} from "lucide-react"
import {Button} from "@/components/ui/button"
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
    LoginSchema,
    type LoginSchemaInfer,
} from "@/shemas/authentication.schema"
import {zodResolver} from "@hookform/resolvers/zod"
import {createFileRoute, redirect, useRouter} from "@tanstack/react-router"
import {useForm} from "react-hook-form"
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card"
import {
    getAuthenticatedUserAsync,
    loginAsync,
} from "@/services/authentication.service"
import {toast} from "sonner"

export const Route = createFileRoute("/")({
    component: RouteComponent,
    loader: async () => {
        const {data} = await getAuthenticatedUserAsync()

        if (data.userId) {
            if (data.role.toLowerCase() === "manager")
                throw redirect({to: "/manager/staffs"})
            if (data.role.toLowerCase() === "staff")
                throw redirect({to: "/staff/schedules"})
        }
    },
})

export function RouteComponent() {
    const router = useRouter()

    const form = useForm<LoginSchemaInfer>({
        resolver: zodResolver(LoginSchema),
        defaultValues: {username: "", password: ""},
    })

    const [showPassword, setShowPassword] = useState(false)

    const textFields = [
        {name: "username", label: "Username", type: "text"},
        {name: "password", label: "Password", type: "password"},
    ] as const

    const onSubmit = async (values: LoginSchemaInfer) => {
        try {
            await loginAsync(values)
            toast.success("Login successful", {
                id: "login-success",
                duration: 1000,
            })
            setTimeout(() => router.navigate({to: "/manager/staffs"}), 1100)
        } catch (error) {
            console.log(error)
            toast.error("Login failed", {
                id: "login-failed",
                description: "Please check your credentials.",
            })
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <Card className="w-full max-w-85 shadow-lg">
                <CardHeader>
                    <CardTitle className="text-2xl text-center font-bold">
                        <div className="flex items-center justify-center">
                            <img
                                src={"/logo.png"}
                                alt="Company Logo"
                                className="h-12 w-auto object-contain"
                                loading="eager"
                                width={160}
                                height={48}
                            />
                        </div>
                    </CardTitle>
                </CardHeader>

                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="flex flex-col space-y-4">
                            {textFields.map(({name, label, type}) => {
                                // For password field, override type if showPassword is true
                                const inputType =
                                    name === "password"
                                        ? showPassword
                                            ? "text"
                                            : "password"
                                        : type

                                return (
                                    <FormField
                                        key={name}
                                        control={form.control}
                                        name={name}
                                        render={({field}) => (
                                            <FormItem className="w-full relative">
                                                <FormLabel className="text-sm font-medium text-gray-700">
                                                    {label}
                                                </FormLabel>
                                                <FormControl>
                                                    <div className="relative w-full">
                                                        <Input
                                                            {...field}
                                                            type={inputType}
                                                            placeholder={`Enter ${label.toLowerCase()}`}
                                                            className="mt-1 w-full pr-10 rounded-md border-gray-300 shadow-sm focus:border-accent focus:ring-accent sm:text-sm"
                                                        />
                                                        {name ===
                                                            "password" && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setShowPassword(
                                                                        !showPassword,
                                                                    )
                                                                }
                                                                className="absolute right-3 top-[55%] -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                                                {showPassword ? (
                                                                    <EyeOff className="h-4 w-4" />
                                                                ) : (
                                                                    <Eye className="h-4 w-4" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                )
                            })}

                            <CardFooter className="p-0">
                                <Button
                                    type="submit"
                                    className="w-full bg-accent hover:bg-accent/90 text-background font-semibold py-2 rounded-md transition">
                                    Login
                                </Button>
                            </CardFooter>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    )
}
