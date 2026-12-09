import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { Card } from "@/components/ui/Card";
import { Stack } from "@/components/ui/Layout";
import { SectionTitle } from "@/components/ui/Typography";

/*
 * AuthForm
 * --------
 * Frame for login, registration and password reset: one card with a
 * heading and a form. Signed-in users are sent home.
 */
export default function AuthForm({ title, onSubmit, children }) {
  useRedirectWhenSignedIn();

  return (
    <Card $padded>
      <Stack as="form" $gap="m" onSubmit={onSubmit} aria-label={title}>
        <SectionTitle as="h1">{title}</SectionTitle>
        {children}
      </Stack>
    </Card>
  );
}

function useRedirectWhenSignedIn() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && router.pathname !== "/") {
      router.replace("/");
    }
  }, [status, router]);
}

/*
 * useSubmit – runs an async action from a form submit and keeps
 * the busy state and the feedback message ({ text, variant }).
 * The action returns a message to show, or nothing.
 */
export function useSubmit(action) {
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsBusy(true);
    setMessage(null);
    try {
      const result = await action(new FormData(event.target));
      if (result) setMessage(result);
    } catch (error) {
      console.error(error);
      setMessage({ text: "Da ist etwas schiefgelaufen. Bitte versuch es noch einmal.", variant: "alert" });
    }
    setIsBusy(false);
  }

  return { isBusy, message, handleSubmit };
}

/* POST JSON to an account API route; returns { ok, message } */
export async function postJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, message: data.message };
}
