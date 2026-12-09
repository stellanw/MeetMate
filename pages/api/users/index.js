import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { requireUser } from "@/utils/apiSession";

/*
 * GET /api/users → everyone's public profile (id, name, picture) for the
 * mate search. Signed-in users only; no emails, friend lists or requests.
 */
export default async function handler(request, response) {
  const user = await requireUser(request, response);
  if (!user) return;

  if (request.method !== "GET") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  await dbConnect();
  const users = await User.find({}, { name: 1, image: 1 }).lean();
  return response.status(200).json(users);
}
