import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { isValidId, requireUser } from "@/utils/apiSession";

/*
 * GET /api/users/:id/avatar → the uploaded profile picture (JPEG).
 * The URL carries ?v=<upload time>, so the browser may cache it for good.
 */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  const { id } = request.query;
  if (!isValidId(id)) return response.status(404).end();

  await dbConnect();
  const user = await User.findById(id).select("+avatar").lean();
  if (!user?.avatar) return response.status(404).end();

  const data = Buffer.from(user.avatar.buffer ?? user.avatar);
  response.setHeader("Content-Type", "image/jpeg");
  response.setHeader("Cache-Control", "private, max-age=31536000, immutable");
  return response.status(200).send(data);
}
