import useSWR from "swr";
import { useSession } from "next-auth/react";

/*
 * useMates – mates, open requests and suggestions, fresh from the server.
 * Polls in the background, so a new request shows up without a reload
 * (the tab badge and the mates page share this one request).
 *   data: { mates, incoming, outgoing, suggestions }  – each [{ _id, name, image }]
 */
export const MATES_KEY = "/api/mates";
const REFRESH_MS = 30 * 1000;

export default function useMates() {
  const { status } = useSession();
  return useSWR(status === "authenticated" ? MATES_KEY : null, {
    refreshInterval: REFRESH_MS,
  });
}
