import { useState } from "react";
import { useRouter } from "next/router";
import useSWR, { useSWRConfig } from "swr";
import { useSession } from "next-auth/react";
import styled from "styled-components";
import { FiCheck, FiEdit3, FiTrash2, FiX } from "react-icons/fi";
import useStore from "@/store";
import CardForm from "../CardForm";
import PageLayout from "@/components/Layout/PageLayout";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardCloseButton,
  CardTitle,
  JoinBadge,
  TitleCard,
} from "@/components/ui/Card";
import Face from "@/Icons/Face";
import Avatar from "@/components/ui/Avatar";
import { ChipList, PersonChip, PersonChipButton } from "@/components/ui/Chip";
import { FormGrid, FormLabel, FormValue } from "@/components/ui/Form";
import { Overlay, Row, Stack } from "@/components/ui/Layout";
import { Paragraphs, StatusText } from "@/components/ui/Typography";
import handleDelete from "@/utils/components/DetailsCard/handleDelete";
import handleJoin from "@/utils/components/DetailsCard/handleJoin";
import { categoryLabel } from "@/utils/categories";
import formatLongDate from "@/utils/formatLongDate";
import { isAuthor, isParticipant } from "@/utils/participation";

/* about as long as the Face animation (--transition-face + smile delay) */
const JOIN_LOCK_MS = 600;

export default function DetailsCard() {
  const router = useRouter();
  const { id } = router.query;
  const endpoint = `/api/activities/${id}`;
  const {
    data: activity,
    isLoading,
    mutate,
    error,
  } = useSWR(id ? endpoint : null);
  const { mutate: mutateGlobal } = useSWRConfig();
  const { data: session } = useSession();
  const { isEditMode, setIsEditMode, handleEditClick } = useStore();
  const userId = session?.user?.id;
  const [isJoining, setIsJoining] = useState(false);

  if (isLoading) return <StatusText>Lädt …</StatusText>;
  if (!activity || error) {
    return <StatusText>Hoppla, da ist etwas schiefgelaufen …</StatusText>;
  }

  const joined = isParticipant(activity, userId);
  const ownActivity = isAuthor(activity, userId);

  const toggleJoin = async () => {
    if (isJoining) return; // one tap, one change
    setIsJoining(true);
    // stays locked until the badge animation is done, so a double tap
    // does not join and leave again right away
    await Promise.all([
      handleJoin(activity, userId, mutate),
      new Promise((resolve) => setTimeout(resolve, JOIN_LOCK_MS)),
    ]);
    mutateGlobal("/api/activities");
    setIsJoining(false);
  };

  const details = [
    ["Von", activity.author],
    ["Datum", formatLongDate(activity.date)],
    ["Uhrzeit", activity.time],
    ["Ort", activity.location],
    ["Kategorie", categoryLabel(activity.category)],
  ];

  return (
    <PageLayout title={activity.name} showHeader={false} showNavigation={false}>
      <TitleCard $category={activity.category}>
        <JoinBadge together={joined} />
        <CardTitle as="h2" $size="l">
          {activity.name}
        </CardTitle>
        <CardCloseButton onClick={() => router.back()}>
          <FiX />
        </CardCloseButton>
      </TitleCard>

      <Card $padded>
        <Stack $gap="m">
          <FormGrid>
            {details.map(([label, value]) => (
              <DetailRow key={label} label={label} value={value} />
            ))}
          </FormGrid>

          {activity.description && (
            <Stack $gap="s">
              <FormLabel as="span">Beschreibung:</FormLabel>
              <Paragraphs text={activity.description} />
            </Stack>
          )}

          <Participants
            activity={activity}
            me={session?.user}
            onLeave={toggleJoin}
            disabled={isJoining}
          />

          {!joined && (
            <Button $variant="confirm" $wide onClick={toggleJoin} disabled={isJoining}>
              Mitmachen
              <FiCheck />
            </Button>
          )}

          {/* own activity: edit · "Deine Aktivität" · delete */}
          {ownActivity && (
            <Row $gap="m">
              <Button onClick={handleEditClick} $square aria-label="Aktivität bearbeiten">
                <FiEdit3 />
              </Button>
              <StyledOwnActivity>
                <Face together animated={false} />
                Deine Aktivität
              </StyledOwnActivity>
              <Button
                $square
                aria-label="Aktivität löschen"
                onClick={() => {
                  if (window.confirm("Möchtest du diese Aktivität wirklich löschen?")) {
                    handleDelete(endpoint, router);
                  }
                }}
              >
                <FiTrash2 />
              </Button>
            </Row>
          )}
        </Stack>
      </Card>

      {isEditMode && (
        <Overlay>
          <CardForm
            onCancel={() => setIsEditMode(false)}
            existingActivityData={activity}
            pageTitle="Aktivität bearbeiten"
          />
        </Overlay>
      )}
    </PageLayout>
  );
}

/*
 * Who is in – one chip per person, the planner first.
 * Your own chip has an X: tap it to leave (the planner cannot leave).
 */
function Participants({ activity, me, onLeave, disabled }) {
  const known = new Map((activity.people ?? []).map((person) => [String(person._id), person]));
  const ids = [...new Set([activity.authorId, ...(activity.participants ?? [])])];
  const people = ids
    .map((id) =>
      known.get(id) ?? (id === me?.id ? { _id: id, name: me.name, image: me.image } : null)
    )
    .filter(Boolean);

  return (
    <Stack $gap="s">
      <FormLabel as="span">Dabei:</FormLabel>
      <ChipList aria-label="Wer dabei ist">
        {people.map((person) =>
          person._id === me?.id && person._id !== activity.authorId ? (
            <li key={person._id}>
              <PersonChipButton
                as="button"
                onClick={onLeave}
                disabled={disabled}
                aria-label="Absagen – du bist dann nicht mehr dabei"
              >
                <Avatar src={person.image} name={person.name} size="s" />
                Du
                <FiX />
              </PersonChipButton>
            </li>
          ) : (
            <PersonChip key={person._id}>
              <Avatar src={person.image} name={person.name} size="s" />
              {person._id === me?.id ? "Du" : person.name}
            </PersonChip>
          )
        )}
      </ChipList>
    </Stack>
  );
}

function DetailRow({ label, value }) {
  return (
    <>
      <FormLabel as="span">{label}:</FormLabel>
      <FormValue>{value || "–"}</FormValue>
    </>
  );
}

/* same box as a button, but no shadow: it shows a state, it does nothing */
const StyledOwnActivity = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: var(--space-s);
  height: var(--button-height);
  font-family: var(--font-label);
  background-color: var(--color-confirm);
  border: var(--border-medium) solid var(--color-text);
  border-radius: var(--radius-m);

  svg {
    width: var(--icon-m);
    height: var(--icon-m);
  }
`;
