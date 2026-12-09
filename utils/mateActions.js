import { toast } from "react-toastify";

/*
 * Mate actions in the browser. The server knows who you are from the
 * session – only the other person's id is sent. Each returns true on success.
 */
async function call(url, method, successText, errorText) {
  try {
    const response = await fetch(url, { method });
    if (!response.ok) {
      toast.error(errorText);
      return false;
    }
    toast.success(successText);
    return true;
  } catch (error) {
    console.error(error);
    toast.error(errorText);
    return false;
  }
}

export const sendMateRequest = (id) =>
  call(`/api/mates/${id}/request`, "POST", "Anfrage gesendet!", "Anfrage konnte nicht gesendet werden.");

export const acceptMateRequest = (id) =>
  call(`/api/mates/${id}/accept`, "POST", "Neuer Mate hinzugefügt!", "Anfrage nicht gefunden.");

export const declineMateRequest = (id) =>
  call(`/api/mates/${id}/request`, "DELETE", "Anfrage abgelehnt.", "Anfrage nicht gefunden.");

export const removeMate = (id) =>
  call(`/api/mates/${id}`, "DELETE", "Mate entfernt.", "Mate konnte nicht entfernt werden.");
