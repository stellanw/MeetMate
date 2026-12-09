/*
 * Sends an email through Resend (https://resend.com) – plain fetch, no SDK.
 *
 * Needs RESEND_API_KEY and EMAIL_FROM (e.g. "MeetMate <hallo@deine-domain.de>").
 * In development without a key the email is printed to the terminal instead,
 * so the reset flow can be tested locally.
 */
export async function sendEmail({ to, subject, text, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "development") {
      console.info(`\n[email] to: ${to}\n[email] subject: ${subject}\n${text}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY and EMAIL_FROM must be set to send emails");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text, html }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded ${response.status}: ${await response.text()}`);
  }
}
