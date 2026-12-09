import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { isValidId, requireUser } from "@/utils/apiSession";
import { becomeMates } from "@/utils/mates";

/*
 * Mate requests between the signed-in user and user :id
 *   POST   → send a request to :id
 *            (if :id already asked you, you simply become mates)
 *   DELETE → decline the request :id sent you
 * Stored on the receiver: receiver.friendRequests contains the sender's id.
 */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  const { id } = request.query;
  if (!isValidId(id) || id === me.id) {
    return response.status(400).json({ message: "Invalid user" });
  }

  await dbConnect();

  if (request.method === "POST") {
    const other = await User.findById(id, { friends: 1 });
    if (!other) return response.status(404).json({ message: "User not found" });
    if ((me.friends ?? []).includes(id)) {
      return response.status(409).json({ message: "Already mates" });
    }

    if ((me.friendRequests ?? []).includes(id)) {
      await becomeMates(me.id, id);
      return response.status(200).json({ status: "mates" });
    }

    await User.updateOne({ _id: id }, { $addToSet: { friendRequests: me.id } });
    return response.status(200).json({ status: "requested" });
  }

  if (request.method === "DELETE") {
    await User.updateOne({ _id: me.id }, { $pull: { friendRequests: id } });
    return response.status(200).json({ status: "declined" });
  }

  return response.status(405).json({ message: "Method not allowed" });
}
