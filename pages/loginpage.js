import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import styled from "styled-components";
import Logo from "@/Icons/Logo";
import PageLayout from "@/components/Layout/PageLayout";
import AuthForm, { useSubmit } from "@/components/AuthForm";
import { LegalLinks } from "@/components/Legal";
import { ButtonLink, Button } from "@/components/ui/Button";
import { Chip, ChipList } from "@/components/ui/Chip";
import { FormGrid, FormLabel, FormMessage, TextInput } from "@/components/ui/Form";
import { Stack } from "@/components/ui/Layout";
import { SectionTitle, TextLink } from "@/components/ui/Typography";
import { CATEGORIES } from "@/utils/categories";
import { APP_WORDMARK } from "@/utils/site";

/*
 * Login – the first thing new people see:
 * the logo comes together (X → XX), wordmark, what the app is for,
 * then sign in or create an account.
 */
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
    <PageLayout showHeader={false} showNavigation={false}>
      <StyledPage>
        <Hero />

        <AuthForm title="Anmelden" onSubmit={handleSubmit}>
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

        <Stack $gap="s">
          <SectionTitle as="p">Neu hier?</SectionTitle>
          <ButtonLink href="/registrieren" $wide>
            Konto erstellen
          </ButtonLink>
        </Stack>

        <LegalLinks />
      </StyledPage>
    </PageLayout>
  );
}

function Hero() {
  // one X alone at first, then the mate joins and the smile draws
  const [together, setTogether] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTogether(true), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Stack as="header" $gap="m" $center>
      <Logo size="l" together={together} />
      <StyledWordmark>{APP_WORDMARK}</StyledWordmark>
      <StyledTagline>
        Jemand plant was – du bist einfach dabei. Ohne Hin und Her.
      </StyledTagline>
      <StyledCategories aria-label="Wofür MeetMate gut ist">
        {CATEGORIES.filter(({ value }) => value !== "Others").map(({ value, label }) => (
          <Chip key={value} $category={value}>
            {label}
          </Chip>
        ))}
      </StyledCategories>
    </Stack>
  );
}

/* centered on tall screens, scrolls on small ones */
const StyledPage = styled(Stack).attrs({ $gap: "xl" })`
  min-height: calc(100dvh - 2 * var(--space-m));
  justify-content: center;
  padding-block: var(--space-l);
`;

const StyledWordmark = styled.h1`
  font-size: var(--font-size-hero);
  font-weight: var(--font-weight-brand);
  line-height: 1;
  text-align: center;
`;

const StyledTagline = styled.p`
  max-width: 22rem;
  font-size: var(--font-size-m);
  text-align: center;
`;

const StyledCategories = styled(ChipList)`
  justify-content: center;
`;
