import dbConnect from "@/db/connect";
import Activity from "@/db/models/Activity";
import User from "@/db/models/User";
import { PUBLIC_FIELDS } from "@/utils/publicProfile";
import { canSeeActivity, isValidId, requireUser } from "@/utils/apiSession";

export default async function handler(request, response) {
  const user = await requireUser(request, response);
  if (!user) return;

  await dbConnect();
  const { id } = request.query;

  // activities the user may not see answer like missing ones
  const activity = isValidId(id) ? await Activity.findById(id) : null;
  if (!activity || !canSeeActivity(activity, user)) {
    return response.status(404).json({ status: "Not Found" });
  }

  if (request.method === "GET") {
    // who is in: author first, then everyone who joined (name + picture only)
    const ids = [...new Set([activity.authorId, ...(activity.participants ?? [])])];
    const users = await User.find({ _id: { $in: ids.filter(isValidId) } }, PUBLIC_FIELDS).lean();
    const byId = new Map(users.map((person) => [String(person._id), person]));
    const people = ids.map((personId) => byId.get(personId)).filter(Boolean);
    return response.status(200).json({ ...activity.toObject(), people });
  }

  // editing and deleting is only allowed for the author
  if (activity.authorId !== user.id) {
    return response.status(403).json({ message: "Only the author can do this" });
  }

  if (request.method === "PUT") {
    // author and participants never change through the edit form
    const { _id, participants, author, authorId, ...activityData } = request.body;
    await Activity.findByIdAndUpdate(id, activityData);
    return response.status(200).json({ status: `Activity ${id} updated!` });
  }

  if (request.method === "DELETE") {
    await Activity.findByIdAndDelete(id);
    return response
      .status(200)
      .json({ status: `Activity ${id} successfully deleted.` });
  }

  return response.status(405).json({ message: "Method not allowed" });
}
