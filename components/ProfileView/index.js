import styled from "styled-components";
import { FiMapPin } from "react-icons/fi";
import Avatar from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Chip, ChipList } from "@/components/ui/Chip";
import { Stack } from "@/components/ui/Layout";
import { Paragraphs, SectionTitle } from "@/components/ui/Typography";
import { categoryLabel } from "@/utils/categories";

/*
 * ProfileView – how a person shows up for others:
 * picture, name, place, "Über mich", interests.
 * Same view for your own profile and for other people's;
 * children = actions below the name (edit, request, …).
 */
export default function ProfileView({ profile, children }) {
  const { name, image, location, bio, interests = [] } = profile;

  return (
    <Card $padded>
      <Stack $gap="l">
        <Stack $gap="s" $center>
          <Avatar src={image} name={name} size="l" />
          <StyledName>{name}</StyledName>
          {location && (
            <StyledLocation>
              <FiMapPin aria-hidden="true" />
              {location}
            </StyledLocation>
          )}
        </Stack>

        {children}

        {bio && (
          <Stack as="section" $gap="s">
            <SectionTitle as="h3">Über mich</SectionTitle>
            <Paragraphs text={bio} />
          </Stack>
        )}

        {interests.length > 0 && (
          <Stack as="section" $gap="s">
            <SectionTitle as="h3">Hat Lust auf</SectionTitle>
            <ChipList>
              {interests.map((value) => (
                <Chip key={value} $category={value}>
                  {categoryLabel(value)}
                </Chip>
              ))}
            </ChipList>
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

const StyledName = styled.h2`
  font-size: var(--font-size-l);
  text-align: center;
  overflow-wrap: anywhere;
`;

const StyledLocation = styled.p`
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-family: var(--font-label);
  color: var(--color-text-muted);

  svg {
    width: var(--icon-s);
    height: var(--icon-s);
  }
`;
