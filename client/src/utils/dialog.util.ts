import Swal from "sweetalert2"

export async function showDeleteConfirmation() {
    return await Swal.fire({
        icon: "warning",
        title: "Are you sure you want to delete this item?",
        text: "This action cannot be undone",
        showCancelButton: true,
        confirmButtonText: "Delete",
        confirmButtonColor: "red",
    })
}

export async function showLogoutConfirmation() {
    return await Swal.fire({
        icon: "warning",
        title: "Are you sure you want to logout?",
        text: "You will be logged out. You can log in again anytime.",
        showCancelButton: true,
        confirmButtonText: "Logout",
        confirmButtonColor: "red",
    })
}

export async function showSuccessDialog(
    title: string,
    text: string,
    timer = 1000,
) {
    return await Swal.fire({
        icon: "success",
        title,
        text,
        timer,
        showConfirmButton: false,
        timerProgressBar: true,
    })
}

export async function showErrorDialog(
    title: string,
    text: string,
    timer = 1000,
) {
    return await Swal.fire({
        icon: "error",
        title,
        text,
        timerProgressBar: true,
        timer,
        showConfirmButton: false,
    })
}
