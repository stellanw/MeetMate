import crypto from "crypto";
import bcrypt from "bcryptjs";

/*
 * Server-only helpers for email + password accounts (bcrypt, crypto).
 * The plain rules (lengths, limits) live in authRules.js.
 */

import { LOCK_MINUTES, PASSWORD_MAX, PASSWORD_MIN } from "./authRules";

export * from "./authRules";

const BCRYPT_ROUNDS = 12;

/* login errors – the same message for unknown email and wrong password */
export const LOGIN_FAILED = "E-Mail oder Passwort stimmt nicht.";
export const LOGIN_LOCKED = `Zu viele Fehlversuche. Bitte warte ${LOCK_MINUTES} Minuten oder setze dein Passwort zurück.`;

export function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

/* returns an error message in German, or null if the password is fine */
export function passwordProblem(password) {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) {
    return `Das Passwort braucht mindestens ${PASSWORD_MIN} Zeichen.`;
  }
  if (password.length > PASSWORD_MAX) {
    return `Das Passwort darf höchstens ${PASSWORD_MAX} Zeichen haben.`;
  }
  return null;
}

export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/* Reset tokens: the raw token goes into the email, only its hash into the DB */
export function createResetToken() {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

/* Case-insensitive match, so GitHub accounts with mixed-case emails are found too */
export const EMAIL_COLLATION = { locale: "en", strength: 2 };

export function appUrl() {
  return (process.env.NEXTAUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
