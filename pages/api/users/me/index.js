import mongoose from "mongoose";
import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import Activity from "@/db/models/Activity";
import { NAME_MAX, NAME_MIN } from "@/utils/authRules";
import { requireUser } from "@/utils/apiSession";
import { BIO_MAX, LOCATION_MAX } from "@/utils/profileRules";
import { CATEGORIES } from "@/utils/categories";

/*
 * GET    /api/users/me → own profile for the profile form
 * PUT    /api/users/me { name, bio, location, interests } → change the profile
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

  if (request.method === "GET") {
    await dbConnect();
    const profile = await User.findById(user.id, {
      name: 1, image: 1, bio: 1, location: 1, interests: 1,
    }).lean();
    return response.status(200).json(profile);
  }

  if (request.method !== "PUT") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const name = String(request.body?.name ?? "").trim();
  const bio = String(request.body?.bio ?? "").trim();
  const location = String(request.body?.location ?? "").trim();
  const validCategories = new Set(CATEGORIES.map(({ value }) => value));
  const interests = [...new Set(request.body?.interests ?? [])].filter((value) =>
    validCategories.has(value)
  );

  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return response
      .status(400)
      .json({ message: `Der Name braucht ${NAME_MIN} bis ${NAME_MAX} Zeichen.` });
  }
  if (bio.length > BIO_MAX || location.length > LOCATION_MAX) {
    return response.status(400).json({ message: "Der Text ist zu lang." });
  }

  await dbConnect();
  const userId = user.id;
  await User.updateOne({ _id: userId }, { $set: { name, bio, location, interests } });
  // activities store the author name – keep them in sync
  await Activity.updateMany({ authorId: userId }, { author: name });

  return response.status(200).json({ name, bio, location, interests });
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
    // leftovers of the former GitHub login (NextAuth adapter)
    db.collection("accounts").deleteMany({ userId: objectId }),
    db.collection("sessions").deleteMany({ userId: objectId }),
  ]);
  await User.deleteOne({ _id: objectId });
}
