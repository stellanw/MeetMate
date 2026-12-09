import dbConnect from "@/db/connect";
import Activity from "@/db/models/Activity";
import { requireUser, visibleActivitiesFilter } from "@/utils/apiSession";

/*
 * GET  /api/activities → activities the user may see (own, joined, mates')
 * POST /api/activities → create; the author is the signed-in user
 */
export default async function handler(request, response) {
  const user = await requireUser(request, response);
  if (!user) return;

  await dbConnect();

  if (request.method === "GET") {
    const activities = await Activity.find(visibleActivitiesFilter(user));
    return response.status(200).json(activities);
  }

  if (request.method === "POST") {
    try {
      // author is always the signed-in user – never taken from the request
      const { _id, author, authorId, participants, ...activityData } = request.body;
      await Activity.create({
        ...activityData,
        author: user.name,
        authorId: user.id,
        participants: [user.id],
      });
      return response.status(201).json({ status: "Activity created" });
    } catch (error) {
      console.error(error);
      return response.status(400).json({ error: error.message });
    }
  }

  return response.status(405).json({ message: "Method not allowed" });
}
