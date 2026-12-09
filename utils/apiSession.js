import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { isParticipant } from "@/utils/participation";

/*
 * Server helpers for API routes.
 *
 * requireUser  returns the signed-in user from the session, or answers
 *              401 and returns null – call it first in every protected route:
 *                const user = await requireUser(request, response);
 *                if (!user) return;
 */
export async function requireUser(request, response) {
  const session = await getServerSession(request, response, authOptions);
  if (!session?.user?.id) {
    response.status(401).json({ message: "Not signed in" });
    return null;
  }
  return session.user;
}

/*
 * Who may see an activity: its author, everyone who joined,
 * and the author's mates (they get it in their feed to join).
 */
export function canSeeActivity(activity, user) {
  return (
    isParticipant(activity, user.id) || (user.friends ?? []).includes(activity.authorId)
  );
}

/* The same rule as a MongoDB filter, for lists */
export function visibleActivitiesFilter(user) {
  return {
    $or: [
      { authorId: { $in: [user.id, ...(user.friends ?? [])] } },
      { participants: user.id },
    ],
  };
}

export function isValidId(id) {
  return typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
}
