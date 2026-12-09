import { signIn } from "next-auth/react";
import PageLayout from "@/components/Layout/PageLayout";
import AuthForm, { postJson, useSubmit } from "@/components/AuthForm";
import { Button } from "@/components/ui/Button";
import { FormGrid, FormHint, FormLabel, FormMessage, TextInput } from "@/components/ui/Form";
import { TextLink } from "@/components/ui/Typography";
import { NAME_MAX, NAME_MIN, PASSWORD_MAX, PASSWORD_MIN } from "@/utils/authRules";

export default function RegisterPage() {
  const { isBusy, message, handleSubmit } = useSubmit(async (data) => {
    const account = {
      name: data.get("name"),
      email: data.get("email"),
      password: data.get("password"),
    };

    const { ok, message } = await postJson("/api/account/register", account);
    if (!ok) return { text: message, variant: "alert" };

    const result = await signIn("credentials", {
      email: account.email,
      password: account.password,
      redirect: false,
    });
    if (result?.error) return { text: result.error, variant: "alert" };
    window.location.assign("/");
  });

  return (
    <PageLayout title="Registrieren" close="/" showNavigation={false}>
      <AuthForm title="Neues Konto" onSubmit={handleSubmit}>
        <FormGrid>
          <FormLabel htmlFor="register-name">Name:</FormLabel>
          <TextInput
            id="register-name"
            name="name"
            autoComplete="name"
            minLength={NAME_MIN}
            maxLength={NAME_MAX}
            required
          />
          <FormLabel htmlFor="register-email">E-Mail:</FormLabel>
          <TextInput id="register-email" name="email" type="email" autoComplete="email" required />
          <FormLabel htmlFor="register-password">Passwort:</FormLabel>
          <TextInput
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={PASSWORD_MIN}
            maxLength={PASSWORD_MAX}
            aria-describedby="register-password-hint"
            required
          />
        </FormGrid>
        <FormHint id="register-password-hint">Mindestens {PASSWORD_MIN} Zeichen.</FormHint>
        {message && <FormMessage $variant={message.variant}>{message.text}</FormMessage>}
        <Button type="submit" $variant="confirm" $wide disabled={isBusy}>
          {isBusy ? "Konto wird erstellt …" : "Konto erstellen"}
        </Button>
        <p>
          Schon ein Konto? <TextLink href="/">Anmelden</TextLink>
        </p>
        <FormHint>
          Mit der Registrierung gilt unsere{" "}
          <TextLink href="/datenschutz">Datenschutzerklärung</TextLink>.
        </FormHint>
      </AuthForm>
    </PageLayout>
  );
}
