import {getAuthenticatedUser} from "@/services/authentication.service"
import {useQuery} from "@tanstack/react-query"

export const useAuth = () => {
    return useQuery({
        queryKey: ["auth"],
        queryFn: () => getAuthenticatedUser(),
    })
}
