import dbConnect from "@/db/connect";
import Activity from "@/db/models/Activity";
import { canSeeActivity, isValidId, requireUser } from "@/utils/apiSession";

/*
 * POST   /api/activities/:id/join → current user joins
 * DELETE /api/activities/:id/join → current user leaves
 * The user always comes from the session, never from the request body.
 */
export default async function handler(request, response) {
  const user = await requireUser(request, response);
  if (!user) return;

  await dbConnect();
  const { id } = request.query;
  const userId = user.id;

  const activity = isValidId(id) ? await Activity.findById(id) : null;
  if (!activity || !canSeeActivity(activity, user)) {
    return response.status(404).json({ message: "Not found" });
  }

  if (request.method === "POST") {
    await Activity.findByIdAndUpdate(id, { $addToSet: { participants: userId } });
    return response.status(200).json({ joined: true });
  }

  if (request.method === "DELETE") {
    if (activity.authorId === userId) {
      return response
        .status(403)
        .json({ message: "The author cannot leave their own activity" });
    }
    await Activity.findByIdAndUpdate(id, { $pull: { participants: userId } });
    return response.status(200).json({ joined: false });
  }

  return response.status(405).json({ message: "Method not allowed" });
}
