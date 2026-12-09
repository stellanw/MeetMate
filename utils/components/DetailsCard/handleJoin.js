import { toast } from "react-toastify";
import { isParticipant } from "@/utils/participation";

/*
 * Join or leave an activity.
 * Shown right away (optimistic), then kept – no second fetch afterwards,
 * so the join badge animates exactly once. Only a failed request resets it.
 */
export default async function handleJoin(activity, userId, mutate) {
  const joining = !isParticipant(activity, userId);
  const participants = (activity.participants ?? []).filter((id) => id !== userId);

  mutate(
    { ...activity, participants: joining ? [...participants, userId] : participants },
    { revalidate: false }
  );

  try {
    const response = await fetch(`/api/activities/${activity._id}/join`, {
      method: joining ? "POST" : "DELETE",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    console.error(error);
    toast.error("Das hat nicht geklappt. Bitte versuch es noch einmal.");
    mutate(activity, { revalidate: true }); // back to how it was, then sync
  }
}
