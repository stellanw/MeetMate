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
 * PUT    /api/users/me { name?, bio?, location?, interests? } → change these fields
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

  // only the fields that are sent change – each profile tile saves its own
  const body = request.body ?? {};
  const changes = {};

  if ("name" in body) {
    const name = String(body.name ?? "").trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return response
        .status(400)
        .json({ message: `Der Name braucht ${NAME_MIN} bis ${NAME_MAX} Zeichen.` });
    }
    changes.name = name;
  }
  if ("bio" in body) changes.bio = String(body.bio ?? "").trim();
  if ("location" in body) changes.location = String(body.location ?? "").trim();
  if ((changes.bio?.length ?? 0) > BIO_MAX || (changes.location?.length ?? 0) > LOCATION_MAX) {
    return response.status(400).json({ message: "Der Text ist zu lang." });
  }
  if ("interests" in body) {
    const validCategories = new Set(CATEGORIES.map(({ value }) => value));
    changes.interests = [...new Set(Array.isArray(body.interests) ? body.interests : [])]
      .filter((value) => validCategories.has(value));
  }
  if (Object.keys(changes).length === 0) {
    return response.status(400).json({ message: "Nichts zu speichern." });
  }

  await dbConnect();
  const userId = user.id;
  await User.updateOne({ _id: userId }, { $set: changes });
  // activities store the author name – keep them in sync
  if (changes.name) await Activity.updateMany({ authorId: userId }, { author: changes.name });

  return response.status(200).json(changes);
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
