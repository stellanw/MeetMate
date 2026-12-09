import { useState } from "react";
import styled from "styled-components";
import useSWR, { useSWRConfig } from "swr";
import { signOut, useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { FiCamera, FiSave, FiTrash2, FiX } from "react-icons/fi";
import Avatar from "@/components/ui/Avatar";
import { Button, buttonStyles } from "@/components/ui/Button";
import {
  Card,
  CardCloseButton,
  CardTitleInput,
  TitleCard,
} from "@/components/ui/Card";
import { ChipButton, ChipList } from "@/components/ui/Chip";
import { FormHint, FormLabel, TextArea, TextInput } from "@/components/ui/Form";
import { Container, Row, Stack } from "@/components/ui/Layout";
import { SectionTitle, StatusText } from "@/components/ui/Typography";
import { CATEGORIES } from "@/utils/categories";
import { NAME_MAX, NAME_MIN } from "@/utils/authRules";
import { BIO_MAX, LOCATION_MAX } from "@/utils/profileRules";
import { MATES_KEY } from "@/utils/useMates";
import resizeImage from "@/utils/resizeImage";

const PROFILE_KEY = "/api/users/me";

/* Edit the own profile – same layout as the activity form */
export default function ProfileForm({ onClose }) {
  const { data: profile, isLoading } = useSWR(PROFILE_KEY);

  if (isLoading) return <StatusText>Lädt …</StatusText>;
  if (!profile) return <StatusText>Profil konnte nicht geladen werden.</StatusText>;

  // mounted only once the profile is there, so the fields start filled in
  return <ProfileFields profile={profile} onClose={onClose} />;
}

function ProfileFields({ profile, onClose }) {
  const { update } = useSession();
  const { mutate } = useSWRConfig();
  const [interests, setInterests] = useState(profile.interests ?? []);
  const [isSaving, setIsSaving] = useState(false);

  /* everything that shows names or pictures */
  async function refreshEverywhere() {
    await update(); // the session carries name and picture
    mutate(PROFILE_KEY);
    mutate(MATES_KEY);
    mutate("/api/activities");
  }

  function toggleInterest(value) {
    setInterests((current) =>
      current.includes(value)
        ? current.filter((interest) => interest !== value)
        : [...current, value]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    setIsSaving(true);

    const response = await fetch(PROFILE_KEY, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        location: data.get("location"),
        bio: data.get("bio"),
        interests,
      }),
    });

    setIsSaving(false);
    if (!response.ok) {
      const { message } = await response.json().catch(() => ({}));
      toast.error(message ?? "Speichern fehlgeschlagen. Bitte versuch es noch einmal.");
      return;
    }

    await refreshEverywhere();
    toast.success("Profil gespeichert!");
    onClose();
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Möchtest du dein Konto wirklich löschen? Deine Aktivitäten, Mates und Anfragen werden dauerhaft entfernt."
    );
    if (!confirmed) return;

    const response = await fetch(PROFILE_KEY, { method: "DELETE" });
    if (!response.ok) {
      toast.error("Löschen fehlgeschlagen. Bitte versuch es noch einmal.");
      return;
    }
    toast.success("Dein Konto wurde gelöscht.");
    signOut({ callbackUrl: "/" });
  }

  return (
    <Container>
      <Stack as="form" $gap="m" aria-label="Profil bearbeiten" onSubmit={handleSubmit}>
        <TitleCard>
          <CardTitleInput
            name="name"
            aria-label="Dein Name"
            defaultValue={profile.name ?? ""}
            minLength={NAME_MIN}
            maxLength={NAME_MAX}
            autoComplete="name"
            required
          />
          <CardCloseButton onClick={onClose}>
            <FiX />
          </CardCloseButton>
        </TitleCard>

        <Card $padded>
          <Stack $gap="l">
            <AvatarPicker
              image={profile.image}
              name={profile.name}
              onChange={refreshEverywhere}
            />

            <Stack $gap="s">
              <FormLabel htmlFor="profile-location">Wohnort:</FormLabel>
              <TextInput
                id="profile-location"
                name="location"
                defaultValue={profile.location ?? ""}
                maxLength={LOCATION_MAX}
                placeholder="z. B. Hamburg-Eimsbüttel"
                autoComplete="address-level2"
              />
            </Stack>

            <Stack $gap="s">
              <FormLabel htmlFor="profile-bio">Über mich:</FormLabel>
              <StyledBio
                id="profile-bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                maxLength={BIO_MAX}
                placeholder="Was machst du gern? Wo trifft man dich?"
              />
              <FormHint>Höchstens {BIO_MAX} Zeichen.</FormHint>
            </Stack>

            <Stack role="group" aria-labelledby="profile-interests" $gap="s">
              <FormLabel as="span" id="profile-interests">Hat Lust auf:</FormLabel>
              <ChipList>
                {CATEGORIES.filter(({ value }) => value !== "Others").map(
                  ({ value, label }) => (
                    <li key={value}>
                      <ChipButton
                        $category={value}
                        aria-pressed={interests.includes(value)}
                        onClick={() => toggleInterest(value)}
                      >
                        {label}
                      </ChipButton>
                    </li>
                  )
                )}
              </ChipList>
            </Stack>

            <Button type="submit" $variant="confirm" $wide disabled={isSaving}>
              {isSaving ? "Speichern …" : "Speichern"}
              <FiSave />
            </Button>
          </Stack>
        </Card>

        <Card $padded>
          <Stack $gap="m">
            <SectionTitle>Konto löschen</SectionTitle>
            <p>
              Löscht dein Konto mit allen Aktivitäten, die du geplant hast,
              deinen Mates und Anfragen. Das lässt sich nicht rückgängig machen.
            </p>
            <Button type="button" $variant="alert" $wide onClick={handleDeleteAccount}>
              Konto löschen
              <FiTrash2 />
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}

/* Picture with "change" and "remove" – saved right away, not with the form */
function AvatarPicker({ image, name, onChange }) {
  const [isBusy, setIsBusy] = useState(false);

  async function send(method, body) {
    setIsBusy(true);
    try {
      const response = await fetch(`${PROFILE_KEY}/avatar`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await onChange();
      toast.success(method === "PUT" ? "Profilbild gespeichert!" : "Profilbild entfernt.");
    } catch (error) {
      console.error(error);
      toast.error("Das hat nicht geklappt. Versuch es mit einem anderen Bild.");
    }
    setIsBusy(false);
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again
    if (!file) return;
    try {
      send("PUT", { image: await resizeImage(file) });
    } catch (error) {
      console.error(error);
      toast.error("Dieses Bild kann nicht gelesen werden.");
    }
  }

  return (
    <Stack $gap="m" $center>
      <Avatar src={image} name={name} size="l" />
      <Row $justify="center">
        <StyledFileButton aria-disabled={isBusy}>
          <input type="file" accept="image/*" onChange={handleFile} disabled={isBusy} />
          {isBusy ? "Lädt …" : image ? "Bild ändern" : "Bild hochladen"}
          <FiCamera />
        </StyledFileButton>
        {image && (
          <Button
            $square
            $variant="alert"
            aria-label="Profilbild entfernen"
            onClick={() => send("DELETE")}
            disabled={isBusy}
          >
            <FiTrash2 />
          </Button>
        )}
      </Row>
    </Stack>
  );
}

/* label styled as a button – opens the file picker, works with the keyboard */
const StyledFileButton = styled.label`
  ${buttonStyles}

  input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }

  &:focus-within {
    outline: var(--border-medium) solid var(--color-text);
    outline-offset: var(--border-medium);
  }
`;

const StyledBio = styled(TextArea)`
  min-height: calc(2 * var(--card-height));
  overflow: auto;
`;
