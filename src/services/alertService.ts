import Swal, { SweetAlertIcon } from 'sweetalert2'

export const alertService = {
  success(text: string, title = 'Succès') {
    return Swal.fire({ icon: 'success', title, text, confirmButtonText: 'OK' })
  },
  error(text: string, title = 'Erreur') {
    return Swal.fire({ icon: 'error', title, text, confirmButtonText: 'OK' })
  },
  info(text: string, title = 'Information') {
    return Swal.fire({ icon: 'info', title, text, confirmButtonText: 'OK' })
  },
  confirm(text: string, title = 'Confirmer') {
    return Swal.fire({
      icon: 'question',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: 'Oui',
      cancelButtonText: 'Annuler'
    }).then(res => !!res.isConfirmed)
  },
  toast(text: string, icon: SweetAlertIcon = 'success') {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      icon,
      title: text
    })
  }
}

export default alertService
