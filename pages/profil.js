import { useState } from "react";
import useSWR from "swr";
import { signOut } from "next-auth/react";
import { toast } from "react-toastify";
import {
  FiCamera,
  FiEye,
  FiHeart,
  FiLogOut,
  FiMapPin,
  FiMessageCircle,
  FiTrash2,
  FiUser,
  FiX,
} from "react-icons/fi";
import PageLayout from "@/components/Layout/PageLayout";
import ProfileView from "@/components/ProfileView";
import ProfileTile, { TileGrid } from "@/components/ProfileTile";
import {
  AvatarEditor,
  BioEditor,
  InterestsEditor,
  LocationEditor,
  NameEditor,
  PROFILE_KEY,
} from "@/components/ProfileEditors";
import Avatar from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Container, Overlay, Row, Stack } from "@/components/ui/Layout";
import { StatusText } from "@/components/ui/Typography";
import { LegalLinks } from "@/components/Legal";
import { categoryLabel } from "@/utils/categories";

const EMPTY = "Noch leer";

/* Overlay content per tile */
const EDITORS = {
  avatar: AvatarEditor,
  name: NameEditor,
  location: LocationEditor,
  bio: BioEditor,
  interests: InterestsEditor,
  preview: Preview,
};

/*
 * Profile page – one tile per function. Tiles show what is set,
 * a tap opens just that one thing.
 */
export default function ProfilePage() {
  const [open, setOpen] = useState(null);
  const { data: profile, isLoading } = useSWR(PROFILE_KEY);
  const Editor = open && EDITORS[open];

  if (isLoading) {
    return (
      <PageLayout title="Mein Profil">
        <StatusText>Lädt …</StatusText>
      </PageLayout>
    );
  }
  if (!profile) {
    return (
      <PageLayout title="Mein Profil">
        <StatusText>Bitte melde dich an, um dein Profil zu sehen.</StatusText>
      </PageLayout>
    );
  }

  const interests = profile.interests ?? [];

  return (
    <PageLayout title="Mein Profil">
      <TileGrid>
        <ProfileTile
          $wide
          icon={<FiEye />}
          label="So sehen dich deine Mates"
          onClick={() => setOpen("preview")}
        >
          <Row as="span" $gap="m">
            <Avatar src={profile.image} name={profile.name} />
            <strong>{profile.name}</strong>
          </Row>
        </ProfileTile>
        <ProfileTile
          icon={<FiCamera />}
          label="Profilbild"
          value={profile.image ? "Ändern oder entfernen" : EMPTY}
          onClick={() => setOpen("avatar")}
        />
        <ProfileTile
          icon={<FiUser />}
          label="Name"
          value={profile.name}
          onClick={() => setOpen("name")}
        />
        <ProfileTile
          icon={<FiMapPin />}
          label="Wohnort"
          value={profile.location || EMPTY}
          onClick={() => setOpen("location")}
        />
        <ProfileTile
          icon={<FiMessageCircle />}
          label="Über mich"
          value={profile.bio || EMPTY}
          onClick={() => setOpen("bio")}
        />
        <ProfileTile
          icon={<FiHeart />}
          label="Hat Lust auf"
          value={interests.length ? interests.map(categoryLabel).join(", ") : EMPTY}
          onClick={() => setOpen("interests")}
        />
        <ProfileTile
          icon={<FiLogOut />}
          label="Abmelden"
          onClick={() => signOut({ callbackUrl: "/" })}
        />
        <ProfileTile
          $wide
          $variant="alert"
          icon={<FiTrash2 />}
          label="Konto löschen"
          value="Mit allen Aktivitäten, Mates und Anfragen"
          onClick={deleteAccount}
        />
      </TileGrid>

      <LegalLinks />

      {Editor && (
        <Overlay>
          <Editor profile={profile} onClose={() => setOpen(null)} />
        </Overlay>
      )}
    </PageLayout>
  );
}

/* What your mates see on /mates/<you> */
function Preview({ profile, onClose }) {
  return (
    <Container>
      <Stack $gap="m">
        <ProfileView profile={profile}>
          <Row $justify="center">
            <Button onClick={onClose}>
              Schließen <FiX />
            </Button>
          </Row>
        </ProfileView>
      </Stack>
    </Container>
  );
}

async function deleteAccount() {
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
