import dbConnect from "@/db/connect";
import Activity from "@/db/models/Activity";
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
    return response.status(200).json(activity);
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
