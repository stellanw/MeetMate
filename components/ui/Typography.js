import Link from "next/link";
import styled from "styled-components";

/*
 * Typography
 * ----------
 * PageTitle     one per page, in the header
 * SectionTitle  label above a group of content ("Deine nächste Aktivität", …)
 * StatusText    loading, empty and error states
 * Paragraphs    user text: blank lines → paragraphs, single line breaks kept
 * TextLink      inline link in running text ("Passwort vergessen?")
 */

/* Sits in the header next to the logo */
export const PageTitle = styled.h1`
  font-size: var(--font-size-m);
`;

/* part of the interface, not content → label font */
export const SectionTitle = styled.h2`
  font-family: var(--font-label);
  font-size: var(--font-size-s);
`;

export const StatusText = styled.p`
  font-family: var(--font-label);
  padding-block: var(--space-m);
  color: var(--color-text-muted);
  text-align: center;
`;

const StyledParagraphs = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-s);

  p {
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
`;

export function Paragraphs({ text }) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <StyledParagraphs>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </StyledParagraphs>
  );
}

/* Inline link – underlined, so it reads as clickable without a shadow */
export const TextLink = styled(Link)`
  font-family: var(--font-label);
  text-decoration: underline;
  text-underline-offset: var(--space-xs);
`;
