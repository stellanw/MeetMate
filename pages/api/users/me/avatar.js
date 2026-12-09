import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { requireUser } from "@/utils/apiSession";
import { AVATAR_MAX_BYTES } from "@/utils/profileRules";

/*
 * PUT    /api/users/me/avatar { image: "data:image/jpeg;base64,…" }
 *        → store a new profile picture (resized in the browser before)
 * DELETE /api/users/me/avatar → remove it (the single-X fallback shows)
 */
export const config = { api: { bodyParser: { sizeLimit: "400kb" } } };

export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;
  await dbConnect();

  if (request.method === "PUT") {
    const match = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(
      String(request.body?.image ?? "")
    );
    const data = match ? Buffer.from(match[1], "base64") : null;
    const isJpeg = data && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;

    if (!isJpeg) {
      return response.status(400).json({ message: "Bitte lade ein Bild hoch." });
    }
    if (data.length > AVATAR_MAX_BYTES) {
      return response.status(413).json({ message: "Das Bild ist zu groß." });
    }

    const image = `/api/users/${me.id}/avatar?v=${Date.now()}`;
    await User.updateOne({ _id: me.id }, { $set: { avatar: data, image } });
    return response.status(200).json({ image });
  }

  if (request.method === "DELETE") {
    await User.updateOne({ _id: me.id }, { $unset: { avatar: "", image: "" } });
    return response.status(200).json({ image: null });
  }

  return response.status(405).json({ message: "Method not allowed" });
}
