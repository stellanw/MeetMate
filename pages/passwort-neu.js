import { useState } from "react";
import { useRouter } from "next/router";
import PageLayout from "@/components/Layout/PageLayout";
import AuthForm, { postJson, useSubmit } from "@/components/AuthForm";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormGrid, FormHint, FormLabel, FormMessage, TextInput } from "@/components/ui/Form";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/utils/authRules";

/* Opened from the reset email: /passwort-neu?token=… */
export default function NewPasswordPage() {
  const router = useRouter();
  const [isDone, setIsDone] = useState(false);

  const { isBusy, message, handleSubmit } = useSubmit(async (data) => {
    const password = data.get("password");
    if (password !== data.get("passwordRepeat")) {
      return { text: "Die beiden Passwörter sind nicht gleich.", variant: "alert" };
    }

    const { ok, message } = await postJson("/api/account/reset-password", {
      token: router.query.token,
      password,
    });
    if (!ok) return { text: message, variant: "alert" };

    setIsDone(true);
    return { text: "Dein neues Passwort ist gespeichert.", variant: "confirm" };
  });

  return (
    <PageLayout title="Neues Passwort" close="/" showNavigation={false}>
      <AuthForm title="Neues Passwort festlegen" onSubmit={handleSubmit}>
        {!isDone && (
          <>
            <FormGrid>
              <FormLabel htmlFor="new-password">Passwort:</FormLabel>
              <TextInput
                id="new-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={PASSWORD_MIN}
                maxLength={PASSWORD_MAX}
                aria-describedby="new-password-hint"
                required
              />
              <FormLabel htmlFor="new-password-repeat">Wiederholen:</FormLabel>
              <TextInput
                id="new-password-repeat"
                name="passwordRepeat"
                type="password"
                autoComplete="new-password"
                required
              />
            </FormGrid>
            <FormHint id="new-password-hint">Mindestens {PASSWORD_MIN} Zeichen.</FormHint>
          </>
        )}
        {message && <FormMessage $variant={message.variant}>{message.text}</FormMessage>}
        {isDone ? (
          <ButtonLink href="/" $variant="confirm" $wide>
            Zur Anmeldung
          </ButtonLink>
        ) : (
          <Button type="submit" $variant="confirm" $wide disabled={isBusy}>
            {isBusy ? "Wird gespeichert …" : "Passwort speichern"}
          </Button>
        )}
      </AuthForm>
    </PageLayout>
  );
}
