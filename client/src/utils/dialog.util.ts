import Swal from "sweetalert2"
export async function showSuccessDialog(
    title: string,
    text: string,
    timer = 3000
) {
    return await Swal.fire({
        icon: "success",
        title,
        text,
        timer,
    })
}

export async function showErrorDialog(
    title: string,
    text: string,
    timer = 3000
) {
    return await Swal.fire({
        icon: "error",
        title,
        text,
        timer,
    })
}
