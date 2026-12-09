import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { requireUser } from "@/utils/apiSession";
import { PUBLIC_FIELDS } from "@/utils/publicProfile";

/*
 * GET /api/mates → everything the mates page needs, always fresh from the DB
 *   mates        your mates
 *   incoming     people who sent you a request
 *   outgoing     people you sent a request to
 *   suggestions  everyone else
 * Each person: { _id, name, image }
 */
export default async function handler(request, response) {
  const me = await requireUser(request, response);
  if (!me) return;

  if (request.method !== "GET") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  await dbConnect();
  const [self, others] = await Promise.all([
    User.findById(me.id, { friends: 1, friendRequests: 1 }).lean(),
    User.find({ _id: { $ne: me.id } }, { ...PUBLIC_FIELDS, friendRequests: 1 })
      .sort({ name: 1 })
      .collation({ locale: "de", strength: 2 })
      .lean(),
  ]);
  if (!self) return response.status(401).json({ message: "Not signed in" });

  const friends = new Set(self.friends ?? []);
  const incomingIds = new Set(self.friendRequests ?? []);
  const lists = { mates: [], incoming: [], outgoing: [], suggestions: [] };

  for (const { friendRequests, ...person } of others) {
    const id = String(person._id);
    if (friends.has(id)) lists.mates.push(person);
    else if (incomingIds.has(id)) lists.incoming.push(person);
    else if ((friendRequests ?? []).includes(me.id)) lists.outgoing.push(person);
    else lists.suggestions.push(person);
  }

  return response.status(200).json(lists);
}
