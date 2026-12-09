import dbConnect from "@/db/connect";
import { isValidId, requireUser } from "@/utils/apiSession";
import { becomeMates } from "@/utils/mates";

/* POST /api/mates/:id/accept → accept the request :id sent you */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  if (request.method !== "POST") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const { id } = request.query;
  if (!isValidId(id) || !(me.friendRequests ?? []).includes(id)) {
    return response.status(404).json({ message: "No request from this user" });
  }

  await dbConnect();
  await becomeMates(me.id, id);
  return response.status(200).json({ status: "mates" });
}
