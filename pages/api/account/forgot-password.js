import dbConnect from "@/db/connect";
import User from "@/db/models/User";
import { sendEmail } from "@/utils/email";
import { APP_NAME } from "@/utils/site";
import {
  EMAIL_COLLATION,
  RESET_REQUEST_COOLDOWN_SECONDS,
  RESET_TOKEN_MINUTES,
  appUrl,
  createResetToken,
  isValidEmail,
  normalizeEmail,
} from "@/utils/auth";

/*
 * POST /api/account/forgot-password { email }
 * Emails a reset link valid for RESET_TOKEN_MINUTES.
 * Always answers the same, so nobody can find out which emails have an account.
 * Accounts from the former GitHub login set their first password this way.
 */
export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ message: "Method not allowed" });
  }

  const email = normalizeEmail(request.body?.email);
  const answer = () =>
    response.status(200).json({
      message: "Wenn es ein Konto mit dieser E-Mail gibt, haben wir dir einen Link geschickt.",
    });

  if (!isValidEmail(email)) return answer();

  await dbConnect();
  const user = await User.findOne({ email })
    .collation(EMAIL_COLLATION)
    .select("+email +resetRequestedAt");

  if (!user) return answer();

  // one email per minute and account – protects inboxes and the email quota
  const cooldownEnd =
    user.resetRequestedAt &&
    user.resetRequestedAt.getTime() + RESET_REQUEST_COOLDOWN_SECONDS * 1000;
  if (cooldownEnd && cooldownEnd > Date.now()) return answer();

  const { token, tokenHash } = createResetToken();
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        resetTokenHash: tokenHash,
        resetTokenExpires: new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000),
        resetRequestedAt: new Date(),
      },
    }
  );

  const link = `${appUrl()}/passwort-neu?token=${token}`;
  const greeting = user.name ? `Hallo ${user.name},` : "Hallo,";

  try {
    await sendEmail({
      to: user.email,
      subject: `Dein neues Passwort für ${APP_NAME}`,
      text: `${greeting}\n\nüber diesen Link legst du ein neues Passwort fest:\n${link}\n\nDer Link ist ${RESET_TOKEN_MINUTES} Minuten gültig. Wenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren.\n\n${APP_NAME}`,
      html: `<p>${escapeHtml(greeting)}</p><p>über diesen Link legst du ein neues Passwort fest:</p><p><a href="${link}">Neues Passwort festlegen</a></p><p>Der Link ist ${RESET_TOKEN_MINUTES} Minuten gültig. Wenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren.</p><p>${escapeHtml(APP_NAME)}</p>`,
    });
  } catch (error) {
    console.error(error);
    return response
      .status(500)
      .json({ message: "Die E-Mail konnte nicht verschickt werden. Bitte versuch es später noch einmal." });
  }

  return answer();
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
