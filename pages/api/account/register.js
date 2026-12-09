import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import {
  EMAIL_COLLATION,
  NAME_MAX,
  NAME_MIN,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  passwordProblem,
} from "@/utils/auth";

/*
 * POST /api/account/register { name, email, password }
 * Creates an email + password account. The client signs in afterwards.
 */
export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const name = String(request.body?.name ?? "").trim();
  const email = normalizeEmail(request.body?.email);
  const password = request.body?.password;

  if (name.length < NAME_MIN || name.length > NAME_MAX) {
    return response
      .status(400)
      .json({ message: `Der Name braucht ${NAME_MIN} bis ${NAME_MAX} Zeichen.` });
  }
  if (!isValidEmail(email)) {
    return response.status(400).json({ message: "Bitte gib eine gültige E-Mail-Adresse ein." });
  }
  const problem = passwordProblem(password);
  if (problem) {
    return response.status(400).json({ message: problem });
  }

  await dbConnect();
  const existing = await User.findOne({ email })
    .collation(EMAIL_COLLATION)
    .select("+passwordHash");

  if (existing) {
    return response.status(409).json({
      message: existing.passwordHash
        ? "Mit dieser E-Mail gibt es schon ein Konto. Melde dich an oder setze dein Passwort zurück."
        : "Diese E-Mail gehört zu einem GitHub-Konto. Melde dich mit GitHub an oder lege über „Passwort vergessen“ ein Passwort fest.",
    });
  }

  await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    friends: [],
    friendRequests: [],
  });

  return response.status(201).json({ message: "Konto erstellt" });
}
