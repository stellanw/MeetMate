/*
 * What other signed-in users may see of a person.
 * Never emails, password data, friend lists or requests.
 */
export const PUBLIC_FIELDS = { name: 1, image: 1 };
export const PROFILE_FIELDS = { name: 1, image: 1, bio: 1, location: 1, interests: 1 };

/* How the signed-in user relates to someone else */
export function mateStatus(me, otherId, otherFriendRequests = []) {
  if ((me.friends ?? []).includes(otherId)) return "mate";
  if ((me.friendRequests ?? []).includes(otherId)) return "incoming"; // they asked me
  if (otherFriendRequests.includes(me.id)) return "outgoing"; // I asked them
  return "none";
}
