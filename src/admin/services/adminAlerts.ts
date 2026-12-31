import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const alert = Swal.mixin({
  background: "#fcf7f0",
  color: "#28190f",
  confirmButtonColor: "#49301f",
  cancelButtonColor: "#87623e",
  heightAuto: false,
  reverseButtons: true,
  customClass: { popup: "mc-swal-popup" },
});

export function notifySuccess(title: string, text = "") {
  return alert.fire({ icon: "success", title, text });
}
export function notifyError(error: unknown) {
  return alert.fire({
    icon: "error", title: "Unable to complete action",
    text: error instanceof Error ? error.message : String(error || "Please try again."),
  });
}
export async function confirmAction(title: string, text: string, confirmButtonText = "Confirm") {
  return (await alert.fire({
    icon: "warning", title, text, confirmButtonText,
    showCancelButton: true, cancelButtonText: "Cancel", focusCancel: true,
  })).isConfirmed;
}
