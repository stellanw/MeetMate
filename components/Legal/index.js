import styled from "styled-components";
import { useSession } from "next-auth/react";
import PageLayout from "@/components/Layout/PageLayout";
import { Card } from "@/components/ui/Card";
import { Row, Stack } from "@/components/ui/Layout";
import { SectionTitle, TextLink } from "@/components/ui/Typography";

/*
 * Legal pages (Impressum, Datenschutz): readable with and without login.
 * Sections: [{ title, content }]
 */
export function LegalPage({ title, sections }) {
  const { status } = useSession();

  return (
    <PageLayout title={title} close="/" showNavigation={status === "authenticated"}>
      <Card $padded>
        <Stack $gap="l">
          {sections.map(({ title, content }) => (
            <Stack as="section" $gap="s" key={title}>
              <SectionTitle>{title}</SectionTitle>
              <StyledText>{content}</StyledText>
            </Stack>
          ))}
        </Stack>
      </Card>
    </PageLayout>
  );
}

const StyledText = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-s);
  overflow-wrap: anywhere;

  ul {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    padding-left: var(--space-m);
    list-style: disc;
  }

  a {
    text-decoration: underline;
  }
`;

/* Links to Impressum and Datenschutz – login page and profile */
export function LegalLinks() {
  return (
    <Row $gap="m" $justify="center" as="nav" aria-label="Rechtliches">
      <TextLink href="/impressum">Impressum</TextLink>
      <TextLink href="/datenschutz">Datenschutz</TextLink>
    </Row>
  );
}
