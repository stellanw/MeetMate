import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import Activity from "@/db/models/Activity";
import { isValidId, requireUser, visibleActivitiesFilter } from "@/utils/apiSession";
import { PROFILE_FIELDS, mateStatus } from "@/utils/publicProfile";

/*
 * GET /api/users/:id → public profile of a person
 *   { _id, name, image, bio, location, interests,
 *     status: "self" | "mate" | "incoming" | "outgoing" | "none",
 *     activities: their upcoming activities you may see }
 */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  if (request.method !== "GET") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const { id } = request.query;
  if (!isValidId(id)) return response.status(404).json({ message: "Not found" });

  await dbConnect();
  const person = await User.findById(id, { ...PROFILE_FIELDS, friendRequests: 1 }).lean();
  if (!person) return response.status(404).json({ message: "Not found" });

  const { friendRequests, ...profile } = person;
  const today = new Date().toISOString().slice(0, 10);
  const activities = await Activity.find({
    $and: [visibleActivitiesFilter(me), { authorId: id }, { date: { $gte: today } }],
  })
    .sort({ date: 1, time: 1 })
    .lean();

  return response.status(200).json({
    ...profile,
    status: id === me.id ? "self" : mateStatus(me, id, friendRequests ?? []),
    activities,
  });
}
