import { signIn } from "next-auth/react";
import styled from "styled-components";
import { FiGithub } from "react-icons/fi";
import PageLayout from "@/components/Layout/PageLayout";
import AuthForm, { useSubmit } from "@/components/AuthForm";
import { LegalLinks } from "@/components/Legal";
import { Button } from "@/components/ui/Button";
import { FormGrid, FormLabel, FormMessage, TextInput } from "@/components/ui/Form";
import { Divider, Row, Stack } from "@/components/ui/Layout";
import { TextLink } from "@/components/ui/Typography";

export default function LoginPage() {
  const { isBusy, message, handleSubmit } = useSubmit(async (data) => {
    const result = await signIn("credentials", {
      email: data.get("email"),
      password: data.get("password"),
      redirect: false,
    });
    if (result?.error) return { text: result.error, variant: "alert" };
    window.location.assign("/");
  });

  return (
    <PageLayout showNavigation={false}>
      <AuthForm title="Triff dich mit deinen Freund*innen" onSubmit={handleSubmit}>
        <FormGrid>
          <FormLabel htmlFor="login-email">E-Mail:</FormLabel>
          <TextInput id="login-email" name="email" type="email" autoComplete="email" required />
          <FormLabel htmlFor="login-password">Passwort:</FormLabel>
          <TextInput
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </FormGrid>
        {message && <FormMessage $variant={message.variant}>{message.text}</FormMessage>}
        <Button type="submit" $variant="confirm" $wide disabled={isBusy}>
          {isBusy ? "Anmelden …" : "Anmelden"}
        </Button>
        <TextLink href="/passwort-vergessen">Passwort vergessen?</TextLink>
      </AuthForm>

      <StyledOr>
        <Divider />
        <span>oder</span>
        <Divider />
      </StyledOr>

      <Stack $gap="m">
        <Button onClick={() => signIn("github", { callbackUrl: "/" })} $wide>
          <FiGithub />
          Mit GitHub anmelden
        </Button>
        <p>
          Noch kein Konto? <TextLink href="/registrieren">Registrieren</TextLink>
        </p>
      </Stack>

      <LegalLinks />
    </PageLayout>
  );
}

const StyledOr = styled(Row)`
  gap: var(--space-m);
  font-family: var(--font-label);
  color: var(--color-text-muted);

  hr {
    flex: 1;
    border-top-color: var(--color-line-soft);
  }
`;
