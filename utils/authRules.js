/*
 * Account rules shared by the forms (browser) and the API (server).
 * No server-only imports here – this file ends up in the client bundle.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128; // bcrypt only reads the first 72 bytes
export const NAME_MIN = 2;
export const NAME_MAX = 40;

export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 15;
export const RESET_TOKEN_MINUTES = 60;
export const RESET_REQUEST_COOLDOWN_SECONDS = 60;
