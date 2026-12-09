import Link from "next/link";
import styled from "styled-components";
import Avatar from "@/components/ui/Avatar";
import { SplitCard, SplitCardAside, SplitCardMain } from "@/components/ui/Card";

/*
 * PersonCard – one person in a list: picture + name (opens the profile),
 * actions or a short note on the right.
 */
export default function PersonCard({ person, children }) {
  return (
    <SplitCard as="li" $compact $interactive>
      <StyledProfileLink as={Link} href={`/mates/${person._id}`}>
        <Avatar src={person.image} name={person.name} />
        <StyledName>{person.name}</StyledName>
      </StyledProfileLink>
      <SplitCardAside $row>{children}</SplitCardAside>
    </SplitCard>
  );
}

/* Short status instead of a button, e.g. "Angefragt" */
export const PersonNote = styled.span`
  font-family: var(--font-label);
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-align: center;
`;

const StyledProfileLink = styled(SplitCardMain)`
  justify-content: flex-start;
  gap: var(--space-m);
`;

const StyledName = styled.h3`
  font-size: var(--font-size-s);
  overflow-wrap: anywhere;
`;
