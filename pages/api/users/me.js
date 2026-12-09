import mongoose from "mongoose";
import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import Activity from "@/db/models/Activity";
import { NAME_MAX, NAME_MIN } from "@/utils/authRules";
import { requireUser } from "@/utils/apiSession";

/*
 * PUT    /api/users/me { name } → change the display name
 * DELETE /api/users/me          → delete the account and everything linked to it
 */
export default async function handler(request, response) {
  const user = await requireUser(request, response);
  if (!user) return;

  if (request.method === "DELETE") {
    await dbConnect();
    await deleteAccount(user.id);
    return response.status(200).json({ status: "deleted" });
  }

  if (request.method !== "PUT") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const name = String(request.body?.name ?? "").trim();
  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return response
      .status(400)
      .json({ message: `Name must be ${NAME_MIN}–${NAME_MAX} characters` });
  }

  await dbConnect();
  const userId = user.id;
  await User.findByIdAndUpdate(userId, { name });
  // activities store the author name – keep them in sync
  await Activity.updateMany({ authorId: userId }, { author: name });

  return response.status(200).json({ name });
}

async function deleteAccount(userId) {
  const objectId = new mongoose.Types.ObjectId(userId);
  const db = mongoose.connection.db;

  await Promise.all([
    // own activities go, in other activities the user just leaves
    Activity.deleteMany({ authorId: userId }),
    Activity.updateMany({ participants: userId }, { $pull: { participants: userId } }),
    // gone from everyone's mates and requests
    User.updateMany(
      { $or: [{ friends: userId }, { friendRequests: userId }] },
      { $pull: { friends: userId, friendRequests: userId } }
    ),
    // GitHub link and old database sessions of the NextAuth adapter
    db.collection("accounts").deleteMany({ userId: objectId }),
    db.collection("sessions").deleteMany({ userId: objectId }),
  ]);
  await User.deleteOne({ _id: objectId });
}
