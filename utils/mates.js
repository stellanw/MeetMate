import User from "@/db/models/User";

/* both become mates; open requests in both directions are cleared */
export async function becomeMates(userId, otherId) {
  await Promise.all([
    User.updateOne(
      { _id: userId },
      { $addToSet: { friends: otherId }, $pull: { friendRequests: otherId } }
    ),
    User.updateOne(
      { _id: otherId },
      { $addToSet: { friends: userId }, $pull: { friendRequests: userId } }
    ),
  ]);
}
