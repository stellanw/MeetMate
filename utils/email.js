import nodemailer from "nodemailer";

/*
 * Sends an email. Three ways, checked in this order:
 *
 * 1. SMTP – e.g. a mailbox of your web hosting (Hetzner: mail.your-server.de)
 *      SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASSWORD, EMAIL_FROM
 * 2. Resend (https://resend.com) – RESEND_API_KEY, EMAIL_FROM
 * 3. Development without either: the email is printed to the terminal,
 *    so the reset flow can be tested locally.
 *
 * EMAIL_FROM e.g. "MeetMate <hallo@meet-mate.de>" – with SMTP it must be
 * the mailbox you log in with (or an alias of it).
 */
export async function sendEmail({ to, subject, text, html }) {
  const from = process.env.EMAIL_FROM;

  if (process.env.SMTP_HOST && from) {
    const port = Number(process.env.SMTP_PORT ?? 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465, // 465 = TLS from the start, 587 = STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
    await transporter.sendMail({ from, to, subject, text, html });
    return;
  }

  if (process.env.RESEND_API_KEY && from) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text, html }),
    });
    if (!response.ok) {
      throw new Error(`Resend responded ${response.status}: ${await response.text()}`);
    }
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.info(`\n[email] to: ${to}\n[email] subject: ${subject}\n${text}\n`);
    return;
  }

  throw new Error("No email service configured: set SMTP_* or RESEND_API_KEY, and EMAIL_FROM");
}
