import { useState } from "react";
import useSWR from "swr";
import { FiEdit2 } from "react-icons/fi";
import PageLayout from "@/components/Layout/PageLayout";
import ProfileView from "@/components/ProfileView";
import ProfileForm from "@/components/ProfileForm";
import { Button } from "@/components/ui/Button";
import { Overlay } from "@/components/ui/Layout";
import { StatusText } from "@/components/ui/Typography";
import { LegalLinks } from "@/components/Legal";

/* Your own profile – exactly as your mates see it, plus "edit" */
export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const { data: profile, isLoading } = useSWR("/api/users/me");

  const isEmpty = profile && !profile.bio && !profile.location && !profile.interests?.length;

  return (
    <PageLayout title="Mein Profil">
      {isLoading ? (
        <StatusText>Lädt …</StatusText>
      ) : !profile ? (
        <StatusText>Bitte melde dich an, um dein Profil zu sehen.</StatusText>
      ) : (
        <ProfileView profile={profile}>
          {isEmpty && (
            <StatusText>Erzähl deinen Mates ein bisschen über dich.</StatusText>
          )}
          <Button $wide onClick={() => setIsEditing(true)}>
            Profil bearbeiten
            <FiEdit2 />
          </Button>
        </ProfileView>
      )}
      <LegalLinks />

      {isEditing && (
        <Overlay>
          <ProfileForm onClose={() => setIsEditing(false)} />
        </Overlay>
      )}
    </PageLayout>
  );
}
