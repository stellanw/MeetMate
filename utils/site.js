/*
 * The app's name – change it here to rename the app everywhere
 * (header wordmark, browser tab, meta description, emails, legal pages).
 */
export const APP_NAME = "MeetMate"; // in running text and emails
export const APP_WORDMARK = "MEET MATE"; // header on the home page

/* Site-wide texts for <title> and meta tags */
export const SITE_NAME = APP_WORDMARK;
export const SITE_DESCRIPTION = `${APP_WORDMARK}: Treffen mit Freund*innen einfach planen. Aktivität vorschlagen, Freund*innen sagen zu – ohne Abstimmungschaos im Gruppenchat.`;

export function pageTitle(title) {
  return title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} – Treffen mit Freund*innen planen`;
}
