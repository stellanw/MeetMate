import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { hashPassword, hashToken, passwordProblem } from "@/utils/auth";

/*
 * POST /api/account/reset-password { token, password }
 * Sets a new password with the token from the reset email.
 * The token works once; failed-login locks are lifted.
 */
export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const token = String(request.body?.token ?? "");
  const password = request.body?.password;

  const problem = passwordProblem(password);
  if (problem) {
    return response.status(400).json({ message: problem });
  }

  await dbConnect();
  const user = token
    ? await User.findOne({
        resetTokenHash: hashToken(token),
        resetTokenExpires: { $gt: new Date() },
      })
    : null;

  if (!user) {
    return response.status(400).json({
      message: "Der Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.",
    });
  }

  await User.updateOne(
    { _id: user._id },
    {
      $set: { passwordHash: await hashPassword(password) },
      $unset: {
        resetTokenHash: "",
        resetTokenExpires: "",
        failedLogins: "",
        lockedUntil: "",
      },
    }
  );

  return response.status(200).json({ message: "Passwort gespeichert" });
}
