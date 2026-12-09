import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { isValidId, requireUser } from "@/utils/apiSession";

/* DELETE /api/mates/:id → you and :id are no longer mates (on both sides) */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  if (request.method !== "DELETE") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const { id } = request.query;
  if (!isValidId(id)) {
    return response.status(400).json({ message: "Invalid user" });
  }

  await dbConnect();
  await Promise.all([
    User.updateOne({ _id: me.id }, { $pull: { friends: id } }),
    User.updateOne({ _id: id }, { $pull: { friends: me.id } }),
  ]);
  return response.status(200).json({ status: "removed" });
}
