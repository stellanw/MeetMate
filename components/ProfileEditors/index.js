import { useState } from "react";
import styled from "styled-components";
import { useSWRConfig } from "swr";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";
import { FiCamera, FiSave, FiTrash2, FiX } from "react-icons/fi";
import Avatar from "@/components/ui/Avatar";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Card, CardCloseButton, CardTitle, TitleCard } from "@/components/ui/Card";
import { ChipButton, ChipList } from "@/components/ui/Chip";
import { FormHint, TextArea, TextInput } from "@/components/ui/Form";
import { Container, Row, Stack } from "@/components/ui/Layout";
import { CATEGORIES } from "@/utils/categories";
import { NAME_MAX, NAME_MIN } from "@/utils/authRules";
import { BIO_MAX, LOCATION_MAX } from "@/utils/profileRules";
import { MATES_KEY } from "@/utils/useMates";
import resizeImage from "@/utils/resizeImage";

/*
 * Profile editors – one small form per profile tile, opened in an overlay.
 * Each saves only its own field.
 */
export const PROFILE_KEY = "/api/users/me";

/* everything that shows names or pictures */
function useRefreshProfile() {
  const { update } = useSession();
  const { mutate } = useSWRConfig();
  return async () => {
    await update(); // the session carries name and picture
    mutate(PROFILE_KEY);
    mutate(MATES_KEY);
    mutate("/api/activities");
  };
}

/* Frame: title card with close, one card with the field and "Speichern" */
function EditorFrame({ title, onClose, onSubmit, isSaving, children }) {
  return (
    <Container>
      <Stack as="form" $gap="m" aria-label={title} onSubmit={onSubmit}>
        <TitleCard>
          <CardTitle $size="l">{title}</CardTitle>
          <CardCloseButton onClick={onClose}>
            <FiX />
          </CardCloseButton>
        </TitleCard>
        <Card $padded>
          <Stack $gap="m">
            {children}
            {onSubmit && (
              <Button type="submit" $variant="confirm" $wide disabled={isSaving}>
                {isSaving ? "Speichern …" : "Speichern"}
                <FiSave />
              </Button>
            )}
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}

/* Saves { field: value } and closes – used by every text/choice editor */
function useSaveField(onClose) {
  const refresh = useRefreshProfile();
  const [isSaving, setIsSaving] = useState(false);

  async function save(changes) {
    setIsSaving(true);
    const response = await fetch(PROFILE_KEY, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    });
    setIsSaving(false);
    if (!response.ok) {
      const { message } = await response.json().catch(() => ({}));
      toast.error(message ?? "Speichern fehlgeschlagen. Bitte versuch es noch einmal.");
      return;
    }
    await refresh();
    toast.success("Gespeichert!");
    onClose();
  }

  return { save, isSaving };
}

export function NameEditor({ profile, onClose }) {
  const { save, isSaving } = useSaveField(onClose);
  return (
    <EditorFrame
      title="Name"
      onClose={onClose}
      isSaving={isSaving}
      onSubmit={(event) => {
        event.preventDefault();
        save({ name: new FormData(event.target).get("name") });
      }}
    >
      <TextInput
        name="name"
        aria-label="Dein Name"
        defaultValue={profile.name ?? ""}
        minLength={NAME_MIN}
        maxLength={NAME_MAX}
        autoComplete="name"
        autoFocus
        required
      />
      <FormHint>So sehen dich deine Mates – auch bei deinen Aktivitäten.</FormHint>
    </EditorFrame>
  );
}

export function LocationEditor({ profile, onClose }) {
  const { save, isSaving } = useSaveField(onClose);
  return (
    <EditorFrame
      title="Wohnort"
      onClose={onClose}
      isSaving={isSaving}
      onSubmit={(event) => {
        event.preventDefault();
        save({ location: new FormData(event.target).get("location") });
      }}
    >
      <TextInput
        name="location"
        aria-label="Dein Wohnort"
        defaultValue={profile.location ?? ""}
        maxLength={LOCATION_MAX}
        placeholder="z. B. Hamburg-Eimsbüttel"
        autoComplete="address-level2"
        autoFocus
      />
    </EditorFrame>
  );
}

export function BioEditor({ profile, onClose }) {
  const { save, isSaving } = useSaveField(onClose);
  return (
    <EditorFrame
      title="Über mich"
      onClose={onClose}
      isSaving={isSaving}
      onSubmit={(event) => {
        event.preventDefault();
        save({ bio: new FormData(event.target).get("bio") });
      }}
    >
      <StyledBio
        name="bio"
        aria-label="Über mich"
        defaultValue={profile.bio ?? ""}
        maxLength={BIO_MAX}
        placeholder="Was machst du gern? Wo trifft man dich?"
        autoFocus
      />
      <FormHint>Höchstens {BIO_MAX} Zeichen.</FormHint>
    </EditorFrame>
  );
}

export function InterestsEditor({ profile, onClose }) {
  const { save, isSaving } = useSaveField(onClose);
  const [interests, setInterests] = useState(profile.interests ?? []);

  function toggle(value) {
    setInterests((current) =>
      current.includes(value)
        ? current.filter((interest) => interest !== value)
        : [...current, value]
    );
  }

  return (
    <EditorFrame
      title="Hat Lust auf"
      onClose={onClose}
      isSaving={isSaving}
      onSubmit={(event) => {
        event.preventDefault();
        save({ interests });
      }}
    >
      <FormHint>Tipp an, worauf du Lust hast.</FormHint>
      <ChipList>
        {CATEGORIES.filter(({ value }) => value !== "Others").map(({ value, label }) => (
          <li key={value}>
            <ChipButton
              $category={value}
              aria-pressed={interests.includes(value)}
              onClick={() => toggle(value)}
            >
              {label}
            </ChipButton>
          </li>
        ))}
      </ChipList>
    </EditorFrame>
  );
}

/* Picture: saved right away when chosen, no "Speichern" */
export function AvatarEditor({ profile, onClose }) {
  const refresh = useRefreshProfile();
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
      await refresh();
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
    let image;
    try {
      image = await resizeImage(file);
    } catch (error) {
      console.error(error);
      toast.error("Dieses Bild kann nicht gelesen werden.");
      return;
    }
    send("PUT", { image });
  }

  return (
    <EditorFrame title="Profilbild" onClose={onClose}>
      <Stack $gap="m" $center>
        <Avatar src={profile.image} name={profile.name} size="l" />
        <Row $justify="center">
          <StyledFileButton aria-disabled={isBusy}>
            <input type="file" accept="image/*" onChange={handleFile} disabled={isBusy} />
            {isBusy ? "Lädt …" : profile.image ? "Bild ändern" : "Bild hochladen"}
            <FiCamera />
          </StyledFileButton>
          {profile.image && (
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
    </EditorFrame>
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
