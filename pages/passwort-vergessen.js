import PageLayout from "@/components/Layout/PageLayout";
import AuthForm, { postJson, useSubmit } from "@/components/AuthForm";
import { Button } from "@/components/ui/Button";
import { FormGrid, FormLabel, FormMessage, TextInput } from "@/components/ui/Form";
import { RESET_TOKEN_MINUTES } from "@/utils/authRules";

export default function ForgotPasswordPage() {
  const { isBusy, message, handleSubmit } = useSubmit(async (data) => {
    const { ok, message } = await postJson("/api/account/forgot-password", {
      email: data.get("email"),
    });
    return { text: message, variant: ok ? "confirm" : "alert" };
  });

  return (
    <PageLayout title="Passwort vergessen" close="/" showNavigation={false}>
      <AuthForm title="Neues Passwort festlegen" onSubmit={handleSubmit}>
        <p>
          Gib deine E-Mail-Adresse ein. Du bekommst einen Link, über den du ein
          neues Passwort festlegst. Er ist {RESET_TOKEN_MINUTES} Minuten gültig.
        </p>
        <FormGrid>
          <FormLabel htmlFor="forgot-email">E-Mail:</FormLabel>
          <TextInput id="forgot-email" name="email" type="email" autoComplete="email" required />
        </FormGrid>
        {message && <FormMessage $variant={message.variant}>{message.text}</FormMessage>}
        <Button type="submit" $variant="confirm" $wide disabled={isBusy}>
          {isBusy ? "Wird geschickt …" : "Link schicken"}
        </Button>
      </AuthForm>
    </PageLayout>
  );
}
