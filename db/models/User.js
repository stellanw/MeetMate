import mongoose from "mongoose";

const { Schema } = mongoose;

/*
 * Users are created two ways:
 *   GitHub login        → by the NextAuth MongoDB adapter (same collection)
 *   email + password    → by /api/account/register
 * Private fields are `select: false`, so lists like /api/users never send
 * them; load them explicitly with .select("+field") where needed.
 */
const userSchema = new Schema({
  name: { type: String },
  image: { type: String },
  email: { type: String, select: false },
  emailVerified: { type: Date, select: false },
  friends: [{ type: String }],
  friendRequests: [{ type: String }],

  // password login
  passwordHash: { type: String, select: false },
  failedLogins: { type: Number, select: false },
  lockedUntil: { type: Date, select: false },

  // password reset: only the hash of the emailed token is stored
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
  resetRequestedAt: { type: Date, select: false },
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
